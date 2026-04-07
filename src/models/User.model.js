import mongoose from "mongoose";

const availabilitySlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    required: true,
  },
  startTime: { type: String, required: true },
  endTime:   { type: String, required: true },
});

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true },

    role:     { type: String, default: "Mentor" },
    avatar:   { type: String, default: "" },
    location: { type: String, default: "India" },
    about:    { type: String, default: "" },
    offers:   { type: [String], default: [] },
    needs:    { type: [String], default: [] },

    availability: {
      type:    [availabilitySlotSchema],
      default: [],
    },

    rating: { type: Number, default: 0 },
    views:  { type: Number, default: 0 },

    //  NEW — Settings notifications
    notifyEmail:     { type: Boolean, default: true },
    notifyMessages:  { type: Boolean, default: true },
    notifyReminders: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);