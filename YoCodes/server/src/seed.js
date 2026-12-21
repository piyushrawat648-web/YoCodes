import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import problemBank from "./data/problemBank.js";
import { Contest, Discussion, Problem, User } from "./models/index.js";

await mongoose.connect(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/codeblock",
);

try {
  await Problem.updateMany(
    { slug: { $nin: problemBank.map((problem) => problem.slug) } },
    { $set: { active: false } },
  );
  await Problem.bulkWrite(
    problemBank.map((problem) => ({
      updateOne: {
        filter: { slug: problem.slug },
        update: { $set: problem },
        upsert: true,
      },
    })),
  );

  await Contest.updateOne(
    { title: "Start001" },
    {
      $set: {
        title: "Start001",
        description: "A live warm-up contest with original coding challenges.",
        startsAt: new Date(Date.now() - 30 * 60 * 1000),
        endsAt: new Date(Date.now() + 90 * 60 * 1000),
        problems: await Problem.find({
          slug: { $in: ["array-total", "highest-value", "target-pair-indices"] },
        }).distinct("_id"),
        status: "Live",
      },
    },
    { upsert: true },
  );
  await Contest.updateOne(
    { title: "Weekly Code Sprint" },
    {
      $set: {
        title: "Weekly Code Sprint",
        description: "A focused set of original algorithmic challenges.",
        startsAt: new Date(Date.now() + 86400000),
        endsAt: new Date(Date.now() + 93600000),
        problems: await Problem.find({
          slug: {
            $in: [
              "product-from-other-positions",
              "longest-distinct-window",
              "best-contiguous-total",
            ],
          },
        }).distinct("_id"),
        status: "Upcoming",
      },
    },
    { upsert: true },
  );

  let demo = await User.findOne({ email: "demo@codeblock.dev" });
  if (!demo) {
    demo = await User.create({
      name: "CodeBlock Demo",
      email: "demo@codeblock.dev",
      password: await bcrypt.hash("CodeBlock123!", 12),
    });
  }
  await Discussion.updateOne(
    { title: "1st weekly contest" },
    {
      $set: {
        title: "1st weekly contest",
        body: "Share your approach and discuss the weekly contest challenges.",
        category: "Contest",
        author: demo._id,
      },
    },
    { upsert: true },
  );
  await Discussion.updateOne(
    { title: "Interview preparation ideas" },
    {
      $set: {
        title: "Interview preparation ideas",
        body: "Share useful practice resources and interview experiences.",
        category: "Interview",
        author: demo._id,
      },
    },
    { upsert: true },
  );

  console.log(
    `Seed complete: ${problemBank.length} original problems (50 Easy, 30 Medium, 20 Hard).`,
  );
} finally {
  await mongoose.disconnect();
}
