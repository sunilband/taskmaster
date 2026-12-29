export const STATUSES = ["Active", "Inactive", "Completed"] as const;
export const PRIORITIES = ["High", "Medium", "Low"] as const;

export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];

export interface ITask {
  _id: string;
  task: string;
  desc: string;
  priority: Priority;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface ActionResponse {
  error?: string;
  message?: string;
  /** The task that was just deleted, so it can be restored. */
  task?: ITask;
  /** Submitted values, echoed back because React resets forms after an action. */
  values?: { name?: string; email?: string };
}
