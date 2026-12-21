import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem",
      required: true,
    },
    language: String,
    sourceCode: String,
    status: {
      type: String,
      enum: [
        "Accepted",
        "Wrong Answer",
        "Runtime Error",
        "Compilation Error",
        "Time Limit Exceeded",
        "Pending",
        "Judge Unavailable",
      ],
      default: "Pending",
    },
    passed: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    runtime: Number,
    memory: Number,
    details: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true },
);

export default mongoose.model("Submission", submissionSchema);
