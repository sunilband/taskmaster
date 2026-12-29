import mongoose from "mongoose";
import { PRIORITIES, STATUSES } from "@/types";

const schema = new mongoose.Schema(
  { 
    id: {
        type: mongoose.Schema.Types.ObjectId,
        default: function (this: { _id: mongoose.Types.ObjectId }) {
          return this._id;
        },
      },
    task: {
      type: String,
      required: true,
    },
    desc: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      required: true,
    },
    status: {
      type: String,
      enum: STATUSES,
      required: true,
    },
    user: {
        type: String,
        required: true,
    }
  },
  { timestamps: true }
);
const createModel = () => mongoose.model("Task", schema);
export const TaskModel = (mongoose.models.Task as ReturnType<typeof createModel>) ?? createModel();
