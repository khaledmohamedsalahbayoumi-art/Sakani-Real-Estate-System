import { isFinished } from "../constants/leadStages";
import { todayIso } from "./dates";

/** Special values of the "responsible person" filter; other values are user ids. */
export const OWNER_MINE = "mine";
export const OWNER_NONE = "none";

export const EMPTY_LEAD_FILTERS = { status: "", owner: "", dueOnly: false };

/** Needs a call today, or needed one before today. */
export const isDue = (lead) =>
  Boolean(lead.follow_up_at) && !isFinished(lead) && lead.follow_up_at <= todayIso();

/**
 * @param {{ status: string, owner: string, dueOnly: boolean }} filters
 * @param {number} [userId] the signed-in account
 */
export function matchesLeadFilters(lead, { status, owner, dueOnly }, userId) {
  if (status && lead.status !== status) return false;
  if (dueOnly && !isDue(lead)) return false;
  if (owner === OWNER_NONE) return !lead.assigned_to;
  if (owner === OWNER_MINE) return lead.assigned_to === userId;
  return !owner || lead.assigned_to === Number(owner);
}
