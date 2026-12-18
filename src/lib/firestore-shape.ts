import type { EventDoc } from "../types";

/** Firestore rejects `undefined` field values; drop them. */
export function stripUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

/** One payment document per member per month, so duplicates are impossible. */
export const paymentId = (uid: string, month: string) => `${uid}_${month}`;

type EventFields = Omit<EventDoc, "id" | "createdAt" | "createdBy">;

/** Update payload for an event; a removed cover becomes the given delete sentinel. */
export function eventUpdate<D>(e: EventFields, del: D): Omit<EventFields, "coverUrl"> & { coverUrl: string | D } {
  return { ...e, coverUrl: e.coverUrl ? e.coverUrl : del };
}
