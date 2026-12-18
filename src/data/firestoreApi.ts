import {
  addDoc, arrayRemove, deleteField, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, increment, orderBy, query,
  onSnapshot, runTransaction, setDoc, updateDoc, where, writeBatch,
  type DocumentReference, type Query,
} from "firebase/firestore";
import { db } from "../firebase";
import { DEFAULT_MONTHLY_AMOUNT, DEFAULT_QR_CODES } from "../config";
import { paymentTotalDelta } from "../lib/payments";
import { eventUpdate, paymentId, stripUndefined } from "../lib/firestore-shape";
import type { Api, Topic } from "./api";
import type { EventDoc, ExpenseDoc, IdeaDoc, MonthDoc, PaymentDoc, RsvpDoc, SettingsDoc, UserDoc } from "../types";

const withId = <T,>(d: { id: string; data(): unknown }) => ({ id: d.id, ...(d.data() as object) }) as T;
const monthRef = (m: string) => doc(db(), "months", m);

function topicRef(t: Topic): DocumentReference | Query {
  switch (t.kind) {
    case "users": return collection(db(), "users");
    case "user": return doc(db(), "users", t.uid);
    case "events": return collection(db(), "events");
    case "event": return doc(db(), "events", t.id);
    case "rsvps": return collection(db(), "events", t.eventId, "rsvps");
    case "settings": return doc(db(), "settings", "app");
    case "payments": return collection(db(), "payments");
    // Members may only read their own payments, so their listener must ask for exactly those.
    case "myPayments": return query(collection(db(), "payments"), where("uid", "==", t.uid));
    case "months": return collection(db(), "months");
    case "expenses": return collection(db(), "expenses");
    case "ideas": return collection(db(), "ideas");
  }
}

export const firestoreApi: Api = {
  watch(topic, onChange) {
    let first = true;
    const ref = topicRef(topic);
    const next = () => {
      if (first) { first = false; return; } // the first snapshot is just the current state
      onChange();
    };
    const fail = (e: Error) => console.warn("Live updates paused:", topic.kind, e.message);
    return "type" in ref && ref.type === "document" ? onSnapshot(ref as DocumentReference, next, fail) : onSnapshot(ref as Query, next, fail);
  },

  async getUser(uid) {
    const s = await getDoc(doc(db(), "users", uid));
    return s.exists() ? (s.data() as UserDoc) : null;
  },
  async createUser(user, dob) {
    const b = writeBatch(db());
    b.set(doc(db(), "users", user.uid), stripUndefined(user));
    if (dob) b.set(doc(db(), "users", user.uid, "private", "profile"), { dob });
    await b.commit();
  },
  async updateProfile(uid, patch, dob) {
    const b = writeBatch(db());
    b.update(doc(db(), "users", uid), stripUndefined(patch));
    if (dob) b.set(doc(db(), "users", uid, "private", "profile"), { dob });
    await b.commit();
  },
  async getDob(uid) {
    const s = await getDoc(doc(db(), "users", uid, "private", "profile"));
    return s.exists() ? ((s.data() as { dob: string }).dob ?? null) : null;
  },
  async listUsers() {
    const s = await getDocs(query(collection(db(), "users"), orderBy("name")));
    return s.docs.map((d) => d.data() as UserDoc);
  },
  async setRole(uid, role) {
    await updateDoc(doc(db(), "users", uid), { role });
  },
  async setStatus(uid, status) {
    await updateDoc(doc(db(), "users", uid), { status });
  },

  async listEvents() {
    const s = await getDocs(query(collection(db(), "events"), orderBy("date", "desc")));
    return s.docs.map((d) => withId<EventDoc>(d));
  },
  async getEvent(id) {
    const s = await getDoc(doc(db(), "events", id));
    return s.exists() ? withId<EventDoc>(s) : null;
  },
  async createEvent(e, by) {
    const r = await addDoc(collection(db(), "events"), stripUndefined({ ...e, createdBy: by, createdAt: Date.now() }));
    return r.id;
  },
  async updateEvent(id, e) {
    await updateDoc(doc(db(), "events", id), eventUpdate(stripUndefined(e), deleteField()));
  },
  async deleteEvent(id) {
    await deleteDoc(doc(db(), "events", id));
  },
  async listRsvps(eventId) {
    const s = await getDocs(collection(db(), "events", eventId, "rsvps"));
    return s.docs.map((d) => d.data() as RsvpDoc);
  },
  async setRsvp(eventId, rsvp) {
    await setDoc(doc(db(), "events", eventId, "rsvps", rsvp.uid), stripUndefined(rsvp));
  },

  async getSettings() {
    const s = await getDoc(doc(db(), "settings", "app"));
    const d = (s.exists() ? s.data() : {}) as Partial<SettingsDoc>;
    return {
      monthlyAmount: d.monthlyAmount ?? DEFAULT_MONTHLY_AMOUNT,
      qrCodes: d.qrCodes?.length ? d.qrCodes : DEFAULT_QR_CODES,
    };
  },
  async saveSettings(s) {
    await setDoc(doc(db(), "settings", "app"), s);
  },

  async listMyPayments(uid) {
    const s = await getDocs(query(collection(db(), "payments"), where("uid", "==", uid)));
    return s.docs.map((d) => withId<PaymentDoc>(d)).sort((a, b) => b.createdAt - a.createdAt);
  },
  async listPaymentsForMonth(month) {
    const s = await getDocs(query(collection(db(), "payments"), where("month", "==", month)));
    return s.docs.map((d) => withId<PaymentDoc>(d)).sort((a, b) => b.createdAt - a.createdAt);
  },
  async submitPayment(p) {
    // Fixed id: a second submission for the same month is an update, which the
    // rules only allow when the earlier one was rejected.
    await setDoc(doc(db(), "payments", paymentId(p.uid, p.month)), { ...stripUndefined(p), status: "pending", createdAt: Date.now() });
  },
  async reviewPayment(id, status, by) {
    await runTransaction(db(), async (tx) => {
      const ref = doc(db(), "payments", id);
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error("Payment not found");
      const p = snap.data() as PaymentDoc;
      const delta = paymentTotalDelta(p.status, status, p.amount);
      tx.update(ref, { status, reviewedBy: by });
      if (delta) tx.set(monthRef(p.month), { collected: increment(delta) }, { merge: true });
    });
  },
  async getMonth(month) {
    const s = await getDoc(monthRef(month));
    const d = (s.exists() ? s.data() : {}) as Partial<MonthDoc>;
    return { collected: d.collected ?? 0, spent: d.spent ?? 0 };
  },
  async listMonths(year) {
    const s = await getDocs(collection(db(), "months"));
    const out: Record<string, MonthDoc> = {};
    s.docs.filter((d) => d.id.startsWith(`${year}-`)).forEach((d) => {
      const m = d.data() as Partial<MonthDoc>;
      out[d.id] = { collected: m.collected ?? 0, spent: m.spent ?? 0 };
    });
    return out;
  },
  async listExpenses(month) {
    const s = await getDocs(query(collection(db(), "expenses"), where("month", "==", month)));
    return s.docs.map((d) => withId<ExpenseDoc>(d)).sort((a, b) => b.createdAt - a.createdAt);
  },
  async addExpense(e) {
    const b = writeBatch(db());
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined && v !== ""));
    b.set(doc(collection(db(), "expenses")), { ...clean, createdAt: Date.now() });
    b.set(monthRef(e.month), { spent: increment(e.amount) }, { merge: true });
    await b.commit();
  },
  async deleteExpense(id) {
    await runTransaction(db(), async (tx) => {
      const ref = doc(db(), "expenses", id);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const e = snap.data() as ExpenseDoc;
      tx.delete(ref);
      tx.set(monthRef(e.month), { spent: increment(-e.amount) }, { merge: true });
    });
  },

  async listIdeas() {
    const s = await getDocs(collection(db(), "ideas"));
    return s.docs.map((d) => withId<IdeaDoc>(d));
  },
  async addIdea(i) {
    await addDoc(collection(db(), "ideas"), { ...i, voters: [], createdAt: Date.now() });
  },
  async setVote(id, uid, on) {
    await updateDoc(doc(db(), "ideas", id), { voters: on ? arrayUnion(uid) : arrayRemove(uid) });
  },
  async deleteIdea(id) {
    await deleteDoc(doc(db(), "ideas", id));
  },
};
