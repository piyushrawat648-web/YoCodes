import mongoose from "mongoose";

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true, required: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },
    tags: [String],
    description: String,
    examples: [{ input: String, output: String, explanation: String }],
    constraints: [String],
    starterCode: { type: Map, of: String, default: {} },
    testCases: [
      {
        input: String,
        output: String,
        hidden: { type: Boolean, default: false },
      },
    ],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("Problem", problemSchema);
