import { loadMembers } from '@handlers/modules';
import { Job } from '@structures/Job';

const isJob = (value: unknown): value is Job => value instanceof Job;

/**
 * Loads every scheduled job.
 */
export const loadJobs = (): Promise<Job[]> =>
  loadMembers(import.meta.glob<object>('@src/jobs/**/*.{ts,js}'), isJob, 'jobs');
