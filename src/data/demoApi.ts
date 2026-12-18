/**
 * In-memory sample data used while Firebase isn't configured (DEMO mode).
 * Nothing here is saved; a page refresh resets it.
 */
import { DEFAULT_MONTHLY_AMOUNT, DEFAULT_QR_CODES } from "../config";
import { addMonths, monthKey } from "../lib/dates";
import { paymentTotalDelta } from "../lib/payments";
import { paymentId } from "../lib/firestore-shape";
import type { Api } from "./api";
import type { EventDoc, ExpenseDoc, IdeaDoc, MonthDoc, PaymentDoc, RsvpDoc, SettingsDoc, UserDoc } from "../types";

export const DEMO_UID = "demo-admin";

const now = new Date();
const thisMonth = monthKey(now);
const mm = thisMonth.slice(5);
const pic = (seed: string, w = 1200, h = 800) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const local = (name: string) => `./local-media/tape-ball-2026/${name}.webp`;
const daysFromNow = (d: number, hour = 19) => {
  const x = new Date(now);
  x.setDate(x.getDate() + d);
  x.setHours(hour, 0, 0, 0);
  return x.toISOString();
};

const names = [
  "Ayesha Khan", "Bilal Ahmed", "Hamza Siddiqui", "Fatima Noor", "Usman Tariq", "Sana Malik", "Zain Raza",
  "Hira Shah", "Omar Farooq", "Maryam Iqbal", "Ali Hassan", "Rabia Yousuf",
];

let users: UserDoc[] = [
  { uid: DEMO_UID, name: "Demo Admin", email: "admin@bit-development.dev", role: "admin", status: "approved", birthday: `${mm}-24`, createdAt: 1 },
  ...names.map((name, i): UserDoc => ({
    uid: `u${i}`,
    name,
    email: name.toLowerCase().replace(" ", ".") + "@bit-development.dev",
    photoUrl: undefined,
    role: "member",
    status: "approved",
    birthday: i === 1 ? `${mm}-21` : i === 4 ? `${mm}-28` : `0${(i % 9) + 1}-1${i % 9}`,
    createdAt: 2 + i,
  })),
  { uid: "g1", name: "Kamran Ali", email: "kamran.ali@gmail.com", role: "member", status: "pending", createdAt: 50 },
];
const dobs: Record<string, string> = { [DEMO_UID]: `1996-${mm}-24` };

let events: EventDoc[] = [
  {
    id: "e1", title: "Friday Futsal Night", description: "5-a-side futsal at the indoor arena. Teams are picked on the spot. Bring sports shoes and water!",
    date: daysFromNow(6, 20), location: "Kokan Ground, PECHS", coverUrl: pic("futsal"), media: [], createdBy: DEMO_UID, createdAt: 1,
  },
  {
    id: "e2", title: "Year-End Dinner", description: "Celebrating 2026 together: dinner, awards and a few surprises.",
    date: daysFromNow(14, 20), location: "Do Darya, Karachi", coverUrl: pic("dinner"), media: [], createdBy: DEMO_UID, createdAt: 2,
  },
  {
    // Real event. Photos live in public/local-media (git-ignored, local preview only).
    id: "e3", title: "Tape Ball Tournament: Bit-Dev Global vs Sandline Global",
    description:
      "Friday night under the lights at Urban Turf: Bit-Dev Global (home) took on Sandline Global (away) in our tape ball tournament, 9 to 11 PM.\n\n" +
      "🏆 Champions: Strikers (captain Abdul Ahad)\n" +
      "🏏 Best Batsman: Muhammad Areeb\n" +
      "🎯 Best Bowler: Shuja Ali\n" +
      "⭐ Player of the Match: Imran Khan\n\n" +
      "Teams\n" +
      "⚡ Thunder: Altaf bhai (C), Abrar bhai, Momin, Sarim, Shaiq Feroz, Kashif bhai son, Zeeshan, Imran\n" +
      "🔥 Strikers: Ahad bhai (C), Zain bhai, Ali Raza, Shuja, Jawwad, Fahad, Konain, Noman Ejaz\n" +
      "🛡️ Warriors: Faheem bhai (C), Areeb, Taha, Nisar, Kashan, Shaheer, Illiyan Shah\n" +
      "💪 Titans: Noel bhai (C), Owais bhai, Noor bhai, Shawir, Adeel, Daniyal, Ali Hassan, Omer\n" +
      "Umpire for all matches: Zahid bhai\n\n" +
      "Thanks to everyone who played and came to support!",
    date: "2026-12-11T16:00:00.000Z", location: "Urban Turf (indoor cricket), Karachi",
    coverUrl: local("banner-trophies"),
    media: [
      { type: "image", url: local("banner-trophies") },
      { type: "image", url: local("champions") },
      { type: "image", url: local("best-batsman") },
      { type: "image", url: local("best-bowler") },
      { type: "image", url: local("player-of-the-match") },
    ],
    createdBy: DEMO_UID, createdAt: 3,
  },
  {
    id: "e4", title: "Bowling & Burgers", description: "Strikes, gutters and way too many fries.",
    date: daysFromNow(-55, 19), location: "Arena, Karsaz", coverUrl: pic("bowling"),
    media: [{ type: "image", url: pic("bowling") }, { type: "image", url: pic("bowling2") }, { type: "image", url: pic("burger") }],
    createdBy: DEMO_UID, createdAt: 4,
  },
  {
    id: "e5", title: "Iftar Get-together", description: "Office iftar with the whole team.",
    date: daysFromNow(-240, 18), location: "Bit-Dev Office", coverUrl: pic("iftar"),
    media: [{ type: "image", url: pic("iftar") }, { type: "image", url: pic("iftar2") }], createdBy: DEMO_UID, createdAt: 5,
  },
];

const rsvps: Record<string, RsvpDoc[]> = {
  e1: users.slice(1, 8).map((u) => ({ uid: u.uid, name: u.name, photoUrl: u.photoUrl, status: "going" })),
  e2: users.slice(2, 12).map((u) => ({ uid: u.uid, name: u.name, photoUrl: u.photoUrl, status: "going" })),
  // Real attendance for the Dec 11 tape ball tournament.
  e3: [
    "Altaf bhai",
    "Abrar bhai",
    "Momin",
    "Sarim",
    "Shaiq Feroz",
    "Kashif bhai son",
    "Zeeshan",
    "Imran",
    "Ahad bhai",
    "Zain bhai",
    "Ali Raza",
    "Shuja",
    "Jawwad",
    "Fahad",
    "Konain",
    "Noman Ejaz",
    "Faheem bhai",
    "Areeb",
    "Taha",
    "Nisar",
    "Kashan",
    "Shaheer",
    "Illiyan Shah",
    "Noel bhai",
    "Owais bhai",
    "Noor bhai",
    "Shawir",
    "Adeel",
    "Daniyal",
    "Ali Hassan",
    "Omer",
    "Zahid bhai",
    "Umair",
    "Madni",
  ].map((name, i): RsvpDoc => ({ uid: `tb${i}`, name, status: "going" })),
  e4: users.slice(3, 10).map((u) => ({ uid: u.uid, name: u.name, photoUrl: u.photoUrl, status: "going" })),
  e5: users.map((u) => ({ uid: u.uid, name: u.name, photoUrl: u.photoUrl, status: "going" })),
};

let settings: SettingsDoc = { monthlyAmount: DEFAULT_MONTHLY_AMOUNT, qrCodes: DEFAULT_QR_CODES };

let payments: PaymentDoc[] = [
  ...users.slice(1, 8).map((u, i): PaymentDoc => ({
    id: `p${i}`, uid: u.uid, name: u.name, month: thisMonth, amount: 200, screenshotUrl: pic(`paid${i}`, 400, 700), status: "confirmed", createdAt: 10 + i,
  })),
  ...users.slice(8, 10).map((u, i): PaymentDoc => ({
    id: `pp${i}`, uid: u.uid, name: u.name, month: thisMonth, amount: 200, status: "pending", createdAt: 30 + i,
    screenshotUrl: pic(`receipt${i}`, 400, 700),
  })),
  { id: "pm1", uid: DEMO_UID, name: "Demo Admin", month: addMonths(thisMonth, -1), amount: 200, screenshotUrl: pic("paid-me", 400, 700), status: "confirmed", createdAt: 5 },
];

const months: Record<string, MonthDoc> = {
  [thisMonth]: { collected: 1400, spent: 0 },
  [addMonths(thisMonth, -1)]: { collected: 8600, spent: 7200 },
  [addMonths(thisMonth, -2)]: { collected: 8400, spent: 6500 },
};

let expenses: ExpenseDoc[] = [
  { id: "x1", month: addMonths(thisMonth, -1), amount: 7200, note: "Cricket ground booking + refreshments", eventId: "e3", createdAt: 1 },
];

let ideas: IdeaDoc[] = [
  { id: "i1", title: "Paintball day", description: "Teams by department, loser buys chai.", createdBy: "u2", createdByName: "Hamza Siddiqui", voters: ["u1", "u3", "u4", "u5", "u6"], createdAt: 3 },
  { id: "i2", title: "Monthly FIFA tournament", description: "PS5 in the meeting room on the last Friday.", createdBy: "u4", createdByName: "Usman Tariq", voters: ["u1", "u2", DEMO_UID], createdAt: 5 },
  { id: "i3", title: "Beach trip to Hawksbay", description: "Early morning, breakfast by the sea.", createdBy: "u3", createdByName: "Fatima Noor", voters: ["u5"], createdAt: 7 },
];

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 250));
const bump = (m: string, k: keyof MonthDoc, n: number) => {
  months[m] = months[m] ?? { collected: 0, spent: 0 };
  months[m][k] += n;
};
let seq = 100;

export const demoApi: Api = {
  getUser: async (uid) => wait(users.find((u) => u.uid === uid) ?? null),
  async createUser(user, dob) {
    users = [...users.filter((u) => u.uid !== user.uid), user];
    dobs[user.uid] = dob;
  },
  async updateProfile(uid, patch, dob) {
    users = users.map((u) => (u.uid === uid ? { ...u, ...patch } : u));
    dobs[uid] = dob;
  },
  getDob: async (uid) => wait(dobs[uid] ?? null),
  listUsers: async () => wait([...users].sort((a, b) => a.name.localeCompare(b.name))),
  async setRole(uid, role) {
    users = users.map((u) => (u.uid === uid ? { ...u, role } : u));
  },
  async setStatus(uid, status) {
    users = users.map((u) => (u.uid === uid ? { ...u, status } : u));
  },

  listEvents: async () => wait(events),
  getEvent: async (id) => wait(events.find((e) => e.id === id) ?? null),
  async createEvent(e, by) {
    const id = `e${++seq}`;
    events = [...events, { ...e, id, createdBy: by, createdAt: Date.now() }];
    return id;
  },
  async updateEvent(id, e) {
    events = events.map((x) => (x.id === id ? { ...x, ...e, coverUrl: e.coverUrl } : x));
  },
  async deleteEvent(id) {
    events = events.filter((e) => e.id !== id);
  },
  listRsvps: async (id) => wait(rsvps[id] ?? []),
  async setRsvp(id, r) {
    rsvps[id] = [...(rsvps[id] ?? []).filter((x) => x.uid !== r.uid), r];
  },

  getSettings: async () => wait(settings),
  async saveSettings(s) {
    settings = s;
  },

  listMyPayments: async (uid) => wait(payments.filter((p) => p.uid === uid).sort((a, b) => b.createdAt - a.createdAt)),
  listPaymentsForMonth: async (m) => wait(payments.filter((p) => p.month === m).sort((a, b) => b.createdAt - a.createdAt)),
  async submitPayment(p) {
    const id = paymentId(p.uid, p.month);
    payments = [...payments.filter((x) => x.id !== id), { ...p, id, status: "pending", createdAt: Date.now() }];
  },
  async reviewPayment(id, status, by) {
    const p = payments.find((x) => x.id === id);
    if (!p) throw new Error("Payment not found");
    const delta = paymentTotalDelta(p.status, status, p.amount);
    payments = payments.map((x) => (x.id === id ? { ...x, status, reviewedBy: by } : x));
    if (delta) bump(p.month, "collected", delta);
  },
  getMonth: async (m) => wait(months[m] ?? { collected: 0, spent: 0 }),
  listMonths: async (y) => wait(Object.fromEntries(Object.entries(months).filter(([k]) => k.startsWith(`${y}-`)))),
  listExpenses: async (m) => wait(expenses.filter((e) => e.month === m)),
  async addExpense(e) {
    expenses = [...expenses, { ...e, id: `x${++seq}`, createdAt: Date.now() }];
    bump(e.month, "spent", e.amount);
  },
  async deleteExpense(id) {
    const e = expenses.find((x) => x.id === id);
    if (!e) return;
    expenses = expenses.filter((x) => x.id !== id);
    bump(e.month, "spent", -e.amount);
  },

  listIdeas: async () => wait(ideas),
  async addIdea(i) {
    ideas = [...ideas, { ...i, id: `i${++seq}`, voters: [], createdAt: Date.now() }];
  },
  async setVote(id, uid, on) {
    ideas = ideas.map((i) => (i.id === id ? { ...i, voters: on ? [...new Set([...i.voters, uid])] : i.voters.filter((v) => v !== uid) } : i));
  },
  async deleteIdea(id) {
    ideas = ideas.filter((i) => i.id !== id);
  },
};
