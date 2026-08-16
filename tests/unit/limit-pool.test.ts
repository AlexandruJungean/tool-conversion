import { describe, expect, it } from "vitest";
import { LimitPool } from "@/lib/limit-pool";

describe("LimitPool", () => {
  it("runs at most the configured number of jobs at once", async () => {
    const pool = new LimitPool(2);
    let current = 0;
    let peak = 0;

    const job = async () => {
      current += 1;
      peak = Math.max(peak, current);
      await new Promise((resolve) => setTimeout(resolve, 20));
      current -= 1;
    };

    await Promise.all([pool.run(job), pool.run(job), pool.run(job), pool.run(job)]);
    expect(peak).toBe(2);
    expect(pool.running).toBe(0);
  });

  it("treats a non-finite limit as unlimited", async () => {
    const pool = new LimitPool(Number.POSITIVE_INFINITY);
    let current = 0;
    const job = async () => {
      current += 1;
    };
    await Promise.all([pool.run(job), pool.run(job), pool.run(job)]);
    expect(current).toBe(3);
  });
});
