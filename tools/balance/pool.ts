// Runs contribution jobs on several processor cores, each in its own process (poolWorker.ts).
import { fork, type ChildProcess } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import type { Job, JobResult, RunJobs } from './contribution';

/** Jobs sent to a worker at a time. */
const BATCH = 6;
interface Batch { jobs: Job[]; done: (r: JobResult[]) => void; fail: (e: Error) => void }

export class Pool {
  private workers: ChildProcess[] = [];
  private idle: ChildProcess[] = [];
  private queue: Batch[] = [];
  private running = new Map<ChildProcess, Batch>();
  private closed = false;

  /** `overrides`: the --set values, which each worker applies to its own copy of the tuning. */
  constructor(overrides: Record<string, number> = {}, size = Math.max(1, availableParallelism() - 2)) {
    for (let i = 0; i < size; i++) {
      const w = fork(fileURLToPath(new URL('./poolWorker.ts', import.meta.url)));
      w.send({ overrides });
      w.on('message', (r) => {
        const batch = this.running.get(w);
        this.running.delete(w);
        this.idle.push(w);
        batch?.done(r as JobResult[]);
        this.pump();
      });
      w.on('exit', () => {
        if (this.closed) return;
        const error = new Error('A balance worker stopped unexpectedly.');
        for (const b of [...this.running.values(), ...this.queue]) b.fail(error);
        this.queue = [];
      });
      this.workers.push(w);
      this.idle.push(w);
    }
  }

  run: RunJobs = async (jobs) => {
    const batches: Promise<JobResult[]>[] = [];
    for (let i = 0; i < jobs.length; i += BATCH) {
      batches.push(new Promise((done, fail) => this.queue.push({ jobs: jobs.slice(i, i + BATCH), done, fail })));
    }
    this.pump();
    return (await Promise.all(batches)).flat();
  };

  close(): void {
    this.closed = true;
    for (const w of this.workers) w.kill();
  }

  private pump(): void {
    while (this.idle.length && this.queue.length) {
      const w = this.idle.pop()!, batch = this.queue.shift()!;
      this.running.set(w, batch);
      w.send({ jobs: batch.jobs });
    }
  }
}
