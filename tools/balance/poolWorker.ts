// One worker of the Pool: applies the --set values, then runs the jobs it's sent.
import { setTuning } from '../../src/sim/tuning';
import { runJob, type Job } from './contribution';

process.on('message', (m: { overrides?: Record<string, number>; jobs?: Job[] }) => {
  for (const [k, v] of Object.entries(m.overrides ?? {})) setTuning(k, v);
  if (m.jobs) process.send!(m.jobs.map(runJob));
});
// The runner was stopped: don't keep working.
process.on('disconnect', () => process.exit());
