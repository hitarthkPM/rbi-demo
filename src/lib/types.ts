/** A run as Meridian's Invoke API describes it (`GET /api/agents/{agent}/runs/{id}`). */
export interface Run {
  activity_id: string;
  status: string;
  /** What the agent handed back at its End — `null` until it finishes. */
  returns: Record<string, unknown> | null;
  /** What it is waiting on — a person's approval in Meridian, with the link to it. */
  waiting: { activity_id: string; workflow?: string; title: string; approvals_url?: string }[];
  message?: string | null;
}

/** One circular as the Ingestion agent listed it. */
export interface Circular {
  listed_title: string;
  page_url: string;
  listed_on: string | null;
  is_known: boolean | null;
}

export interface Obligation { paragraph?: string; obligation?: string; department?: string; deadline?: string }
export interface Note { department?: string; email?: string; subject?: string; body?: string }
