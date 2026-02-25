import { getJSON } from "./http";

export type Health = { status: "ok" };

export function fetchHealth() {
  return getJSON<Health>("/api/health");
}
