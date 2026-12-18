import type { MemberStatus } from "./lib/auth-rules";

export type Role = "member" | "admin";

export interface UserDoc {
  uid: string;
  name: string;
  email: string;
  photoUrl?: string;
  birthday?: string; // "MM-DD"
  role: Role;
  status: MemberStatus;
  createdAt: number;
}

export interface MediaItem {
  type: "image" | "youtube";
  url: string;
}

export interface EventDoc {
  id: string;
  title: string;
  description: string;
  date: string; // ISO datetime
  location: string;
  coverUrl?: string;
  media: MediaItem[];
  createdBy: string;
  createdAt: number;
}

export type RsvpStatus = "going" | "not_going";
export interface RsvpDoc {
  uid: string;
  status: RsvpStatus;
  name: string;
  photoUrl?: string;
}

export type PaymentStatus = "pending" | "confirmed" | "rejected";
export interface PaymentDoc {
  id: string;
  uid: string;
  name: string;
  month: string; // "YYYY-MM"
  amount: number;
  screenshotUrl: string;
  status: PaymentStatus;
  createdAt: number;
  reviewedBy?: string;
}

export interface MonthDoc {
  collected: number;
  spent: number;
}

export interface ExpenseDoc {
  id: string;
  month: string;
  amount: number;
  note: string;
  eventId?: string;
  createdAt: number;
}

export interface IdeaDoc {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  createdByName: string;
  voters: string[];
  createdAt: number;
}

export interface QrCode {
  label: string;
  imageUrl: string;
}

export interface SettingsDoc {
  monthlyAmount: number;
  qrCodes: QrCode[];
}
