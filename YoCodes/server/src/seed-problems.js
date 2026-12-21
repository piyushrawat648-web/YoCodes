import "dotenv/config";
import mongoose from "mongoose";
import problemBank from "./data/problemBank.js";
import { Problem } from "./models/index.js";

await mongoose.connect(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/codeblock",
);

try {
  const slugs = problemBank.map((problem) => problem.slug);
  const upsertResult = await Problem.bulkWrite(
    problemBank.map((problem) => ({
      updateOne: {
        filter: { slug: problem.slug },
        update: { $set: problem },
        upsert: true,
      },
    })),
  );
  const deactivateResult = await Problem.updateMany(
    { active: true, slug: { $nin: slugs } },
    { $set: { active: false } },
  );
  const activeProblems = await Problem.find({ active: true })
    .select("difficulty")
    .lean();
  const counts = activeProblems.reduce(
    (result, problem) => {
      result[problem.difficulty] = (result[problem.difficulty] || 0) + 1;
      return result;
    },
    { Easy: 0, Medium: 0, Hard: 0 },
  );

  console.log(
    JSON.stringify(
      {
        upserted: upsertResult.upsertedCount,
        modified: upsertResult.modifiedCount,
        deactivated: deactivateResult.modifiedCount,
        activeTotal: activeProblems.length,
        difficulties: counts,
      },
      null,
      2,
    ),
  );

  if (
    activeProblems.length !== 100 ||
    counts.Easy !== 50 ||
    counts.Medium !== 30 ||
    counts.Hard !== 20
  ) {
    throw new Error("The active problem set does not match the expected 50/30/20 distribution.");
  }
} finally {
  await mongoose.disconnect();
}
