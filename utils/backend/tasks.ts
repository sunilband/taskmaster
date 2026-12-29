import "server-only";
import type { PipelineStage } from "mongoose";
import type { ITask, Status } from "@/types";
import type { TaskQuery } from "@/utils/taskQuery";
import { connectDB } from "./mongoDB";
import { TaskModel } from "./taskModel";

type StoredTask = Omit<ITask, "_id" | "createdAt" | "updatedAt"> & {
  _id: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
};

/** Plain values that can be sent to the browser. */
export const toTask = (task: StoredTask): ITask => ({
  _id: task._id.toString(),
  task: task.task,
  desc: task.desc,
  priority: task.priority,
  status: task.status,
  createdAt: task.createdAt.toISOString(),
  updatedAt: task.updatedAt.toISOString(),
});

export async function getTasks(userId: string, query: TaskQuery) {
  await connectDB();

  const filter: PipelineStage.Match["$match"] = { user: userId };
  if (query.status.length) filter.status = { $in: query.status };
  if (query.priority.length) filter.priority = { $in: query.priority };
  if (query.q) {
    // shortcut: matches the stored HTML, so "strong" finds bold text; store plain text alongside if that matters
    const match = { $regex: query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = [{ task: match }, { desc: match }];
  }

  const [total, byStatus] = await Promise.all([
    TaskModel.countDocuments(filter),
    TaskModel.aggregate<{ _id: Status; count: number }>([
      { $match: { user: userId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const pages = Math.max(1, Math.ceil(total / query.rows));
  const page = Math.min(query.page, pages);
  const direction = query.descending ? -1 : 1;

  const tasks = await TaskModel.aggregate<StoredTask>([
    { $match: filter },
    { $addFields: { rank: { $indexOfArray: [["Low", "Medium", "High"], "$priority"] } } },
    { $sort: { [query.sort === "priority" ? "rank" : query.sort]: direction, _id: direction } },
    { $skip: (page - 1) * query.rows },
    { $limit: query.rows },
  ]).collation({ locale: "en" });

  return {
    total,
    page,
    pages,
    counts: Object.fromEntries(byStatus.map(({ _id, count }) => [_id, count])) as Partial<Record<Status, number>>,
    tasks: tasks.map(toTask),
  };
}
