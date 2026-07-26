import { stringSchema } from "@lucid-softworks/schema-primitives";
import { type WorkflowExecutionContext } from "@lucid-softworks/workflow-core";
import { defineTask } from "@lucid-softworks/workflow-task";
import { describe, expect, it, vi } from "vitest";

import { withTaskRetry } from "../src/index.js";

const context = {
  attempt: 99,
  executionId: "run",
  results: new Map<string, unknown>(),
  signal: new AbortController().signal,
  taskId: "task",
};

describe("withTaskRetry", () => {
  it("updates attempt context until success", async () => {
    const run = vi.fn<
      (value: string, context: WorkflowExecutionContext) => string
    >((_value, current) => {
      if (current.attempt < 3) throw new Error("retry");
      return String(current.attempt);
    });
    const task = withTaskRetry(
      defineTask({
        id: "task",
        input: stringSchema(),
        output: stringSchema(),
        run,
      }),
      { attempts: 3 },
    );
    await expect(task.run("x", context)).resolves.toBe("3");
    expect(run).toHaveBeenCalledTimes(3);
  });

  it("preserves terminal failure and retry options", async () => {
    const task = withTaskRetry(
      defineTask({
        id: "task",
        input: stringSchema(),
        output: stringSchema(),
        run() {
          throw new Error("terminal");
        },
      }),
      { attempts: 2, shouldRetry: () => false },
    );
    await expect(task.run("x", context)).rejects.toThrow("terminal");
  });
});
