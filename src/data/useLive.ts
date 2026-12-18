import { useEffect } from "react";
import { useAsync } from "../components/ui";
import { api, type Topic } from "./api";

/** How long to wait for a burst of changes to finish before re-fetching once. */
const SETTLE_MS = 250;

/**
 * Like useAsync, but keeps the data fresh: whenever any watched collection
 * changes (another admin approves someone, a payment comes in…) the page
 * re-fetches quietly, without a loading skeleton and without a manual reload.
 */
export function useLive<T>(fn: () => Promise<T>, deps: unknown[], topics: Topic[]) {
  const state = useAsync(fn, deps);
  const { refresh } = state;
  const key = JSON.stringify(topics);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const changed = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void refresh(), SETTLE_MS);
    };
    const stops = (JSON.parse(key) as Topic[]).map((t) => api.watch(t, changed));
    return () => {
      clearTimeout(timer);
      stops.forEach((stop) => stop());
    };
  }, [key, refresh]);
  return state;
}
