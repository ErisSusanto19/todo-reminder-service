import { IScheduler } from "../core/IScheduler";

export class SimpleScheduler implements IScheduler {
  private intervals = new Map<string, NodeJS.Timeout>();

  scheduleRecurring(
    name: string,
    intervalMs: number,
    fn: () => void | Promise<void>
  ): void {

    if(this.intervals.has(name)){
      this.stop(name);
    }

    const interval = setInterval(async () => {
      try {
        await fn();
      } catch (error) {
        console.error(`Scheduler Error [${name}]:`, error);
      }
    }, intervalMs);

    this.intervals.set(name, interval);
    console.log(`Job '${name}' scheduled every ${intervalMs}ms`);
  }

  stop(name: string): void {
    const interval = this.intervals.get(name);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(name);
      console.log(`Job '${name}' stopped`);
    }
  }
}
