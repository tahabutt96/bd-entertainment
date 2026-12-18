import { DEMO } from "../config";
import type {
  EventDoc, ExpenseDoc, IdeaDoc, MonthDoc, PaymentDoc, PaymentStatus, Role, RsvpDoc, SettingsDoc, UserDoc,
} from "../types";
import type { MemberStatus } from "../lib/auth-rules";
import { demoApi } from "./demoApi";
import { firestoreApi } from "./firestoreApi";

export type NewEvent = Omit<EventDoc, "id" | "createdAt" | "createdBy">;
/** Something a page can watch for changes. Each maps to a query the signed-in user is allowed to read. */
export type Topic =
  | { kind: "users" } | { kind: "user"; uid: string }
  | { kind: "events" } | { kind: "event"; id: string } | { kind: "rsvps"; eventId: string }
  | { kind: "settings" }
  | { kind: "payments" } | { kind: "myPayments"; uid: string }
  | { kind: "months" } | { kind: "expenses" } | { kind: "ideas" };

export type NewPayment = Pick<PaymentDoc, "uid" | "name" | "month" | "amount" | "screenshotUrl">;

export interface Api {
  // members
  getUser(uid: string): Promise<UserDoc | null>;
  /** dob null = no date of birth (allowed only for shared accounts). */
  createUser(user: UserDoc, dob: string | null): Promise<void>;
  updateProfile(uid: string, patch: Pick<UserDoc, "name" | "photoUrl" | "birthday">, dob: string | null): Promise<void>;
  getDob(uid: string): Promise<string | null>;
  listUsers(): Promise<UserDoc[]>;
  setRole(uid: string, role: Role): Promise<void>;
  setStatus(uid: string, status: MemberStatus): Promise<void>;

  // events
  listEvents(): Promise<EventDoc[]>;
  getEvent(id: string): Promise<EventDoc | null>;
  createEvent(e: NewEvent, by: string): Promise<string>;
  updateEvent(id: string, e: NewEvent): Promise<void>;
  deleteEvent(id: string): Promise<void>;
  listRsvps(eventId: string): Promise<RsvpDoc[]>;
  setRsvp(eventId: string, rsvp: RsvpDoc): Promise<void>;

  // settings
  getSettings(): Promise<SettingsDoc>;
  saveSettings(s: SettingsDoc): Promise<void>;

  // money
  listMyPayments(uid: string): Promise<PaymentDoc[]>;
  listPaymentsForMonth(month: string): Promise<PaymentDoc[]>;
  submitPayment(p: NewPayment): Promise<void>;
  reviewPayment(id: string, status: PaymentStatus, by: string): Promise<void>;
  getMonth(month: string): Promise<MonthDoc>;
  listMonths(year: number): Promise<Record<string, MonthDoc>>;
  listExpenses(month: string): Promise<ExpenseDoc[]>;
  addExpense(e: Omit<ExpenseDoc, "id" | "createdAt">): Promise<void>;
  deleteExpense(id: string): Promise<void>;

  // ideas
  listIdeas(): Promise<IdeaDoc[]>;
  addIdea(i: Omit<IdeaDoc, "id" | "createdAt" | "voters">): Promise<void>;
  setVote(id: string, uid: string, on: boolean): Promise<void>;
  deleteIdea(id: string): Promise<void>;

  /** Calls onChange whenever the watched data changes (not for the first load). Returns a stop function. */
  watch(topic: Topic, onChange: () => void): () => void;
}

export const api: Api = DEMO ? demoApi : firestoreApi;
