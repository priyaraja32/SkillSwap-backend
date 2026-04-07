import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    user:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title:    { type: String, required: true },
    category: { type: String, default: "code" },
    level:    { type: String, default: "Beginner" },
    status:   { type: String, default: "Active" },
  },
  { timestamps: true }
);

export default mongoose.model("Skill", skillSchema);