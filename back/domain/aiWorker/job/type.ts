import type { FailReason, JobKind } from './enum';

// A job the worker can run next: an identify job carries an image key, an embed
// job carries the text (and, for a plant embedding, the plant it belongs to).
export type ClaimedJob = {
  id: string;
  kind: JobKind;
  imageKey?: string;
  inputText?: string;
  plantId?: string;
};

// identify/diagnose ship the photo (base64); embed ships text. `kind` tells the worker which model/prompt to run.
export type NextJob = {
  jobId?: string;
  kind?: string;
  image?: string;
  contentType?: string;
  text?: string;
};

// What the cloud (Pl@ntNet) answered for an identification: a species, or why there is none.
export type CloudOutcome = { species?: string; reason?: FailReason };
