"use server";

import mongoose from "mongoose";
import { refresh } from "next/cache";
import type { ActionResponse, ITask } from "@/types";
import { getCurrentUser } from "@/utils/backend/session";
import { TaskModel } from "@/utils/backend/taskModel";
import { toTask } from "@/utils/backend/tasks";

// What Quill saves for a blank editor. The schema requires a description, and old tasks already hold this.
const BLANK_DESCRIPTION = "<p><br></p>";

function readTask(formData: FormData) {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    task: text("task").trim(),
    // Browsers submit line breaks as CRLF; stored descriptions use LF.
    desc: text("desc").replace(/\r\n/g, "\n") || BLANK_DESCRIPTION,
    priority: text("priority"),
    status: text("status"),
  };
}

/** Runs a change for the signed-in user, then refreshes the list. */
async function change(run: (userId: string) => Promise<ActionResponse>): Promise<ActionResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "You're logged out. Log in and try again." };
    const result = await run(user.id);
    // Not revalidatePath: tasks are never cached, and that would throw away the prebuilt page shell.
    if (!result.error) refresh();
    return result;
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) return { error: "Fill in the title, priority and status." };
    console.error(error);
    return { error: "Something went wrong on our side. Try again in a moment." };
  }
}

// `id` comes from the client, so check its shape and always scope to the owner.
const owned = (id: unknown, user: string) =>
  typeof id === "string" && mongoose.isObjectIdOrHexString(id) ? { _id: id, user } : null;

const NOT_FOUND = { error: "That task no longer exists." };

export async function createTaskAction(formData: FormData) {
  return change(async (user) => {
    // readTask returns plain strings; the schema enums reject unknown values.
    await new TaskModel({ ...readTask(formData), user }).save();
    return { message: "Task added" };
  });
}

export async function updateTaskAction(formData: FormData) {
  return change(async (user) => {
    const filter = owned(formData.get("id"), user);
    const task = filter && (await TaskModel.findOne(filter));
    if (!task) return NOT_FOUND;
    await task.set(readTask(formData)).save();
    return { message: "Changes saved" };
  });
}

export async function deleteTaskAction(formData: FormData) {
  return change(async (user) => {
    const filter = owned(formData.get("id"), user);
    const task = filter && (await TaskModel.findOneAndDelete(filter));
    if (!task) return NOT_FOUND;
    return { message: "Task deleted", task: toTask(task) };
  });
}

/** Undoes a delete by saving the task again with its original id and dates. */
export async function restoreTaskAction(task: ITask) {
  return change(async (user) => {
    const filter = owned(task?._id, user);
    if (!filter) return NOT_FOUND;
    // Field by field, because the browser could send anything; the schema checks the values.
    const { task: title, desc, priority, status, createdAt, updatedAt } = task;
    await new TaskModel({ ...filter, task: title, desc, priority, status, createdAt, updatedAt }).save({ timestamps: false });
    return { message: "Task restored" };
  });
}
