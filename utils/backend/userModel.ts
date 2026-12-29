import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    validate: {
      validator: function (v: string) {
        return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g.test(v);
      },
      message: (props: { value: string }) => `${props.value} is not a valid email`,
    },
  },
  password: {
    type: String,
    required: true,
    select: false,
    minLength: [6, "Password too short"],
  },
  // Missing on accounts whose password was never changed. Older sessions and reset links stop working.
  passwordChangedAt: Date,
},
{timestamps: true}
);
const createModel = () => mongoose.model("User", schema);
export const UserModel = (mongoose.models.User as ReturnType<typeof createModel>) ?? createModel();
