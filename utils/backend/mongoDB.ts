import "server-only";
import mongoose from "mongoose";
import { env } from "./env";

// Mongoose reuses the open connection, so calling this on every request is cheap.
export const connectDB = () => mongoose.connect(env("MONGO_URI"), { dbName: "TaskMaster" });
