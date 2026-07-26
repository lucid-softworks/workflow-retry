import { retry, type RetryOptions } from "@lucid-softworks/retry";
import { type WorkflowTask } from "@lucid-softworks/workflow-task";

/** Re-runs only the task implementation; runner-level schema checks stay outside. */
export function withTaskRetry<TInput, TOutput>(
  task: WorkflowTask<TInput, TOutput>,
  options: RetryOptions = {},
): WorkflowTask<TInput, TOutput> {
  return {
    ...task,
    run: (input, context) =>
      retry((attempt) => task.run(input, { ...context, attempt }), options),
  };
}
