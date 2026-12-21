import mongoose from "mongoose";

const contestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000 },
    startsAt: Date,
    endsAt: Date,
    problems: [{ type: mongoose.Schema.Types.ObjectId, ref: "Problem" }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    status: {
      type: String,
      enum: ["Upcoming", "Live", "Ended", "Inactive"],
      default: "Upcoming",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Contest", contestSchema);
