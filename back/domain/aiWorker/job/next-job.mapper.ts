import type { FileStorageService } from '../../../infrastructure/file-storage/service';
import { JobKind } from './enum';
import type { ClaimedJob, NextJob } from './type';

// What the worker receives for a claimed job: the text of an embed job, or the photo
// (base64) of an identify or diagnose job. The kind tells the worker which model to run.
export const toNextJob = async (
  claimed: ClaimedJob,
  storage: FileStorageService,
): Promise<NextJob> => {
  if (claimed.kind === JobKind.EMBED) {
    return {
      jobId: claimed.id,
      kind: JobKind.EMBED,
      text: claimed.inputText ?? '',
    };
  }
  const image = await storage.read(claimed.imageKey ?? '');
  return {
    jobId: claimed.id,
    kind: claimed.kind,
    image: Buffer.from(image.body).toString('base64'),
    contentType: image.contentType,
  };
};
