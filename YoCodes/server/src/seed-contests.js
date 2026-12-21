import "dotenv/config";
import mongoose from "mongoose";
import { Contest, Problem } from "./models/index.js";

await mongoose.connect(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/codeblock",
);

try {
  const now = Date.now();
  const contests = [
    {
      title: "Start001",
      description: "A live warm-up contest with original coding challenges.",
      startsAt: new Date(now - 30 * 60 * 1000),
      endsAt: new Date(now + 90 * 60 * 1000),
      slugs: ["array-total", "highest-value", "target-pair-indices"],
      status: "Live",
    },
    {
      title: "Weekly Code Sprint",
      description: "A focused set of original algorithmic challenges.",
      startsAt: new Date(now + 24 * 60 * 60 * 1000),
      endsAt: new Date(now + 26 * 60 * 60 * 1000),
      slugs: [
        "product-from-other-positions",
        "longest-distinct-window",
        "best-contiguous-total",
      ],
      status: "Upcoming",
    },
  ];
  const requestedSlugs = contests.flatMap((contest) => contest.slugs);
  const problems = await Problem.find({
    slug: { $in: requestedSlugs },
    active: true,
  })
    .select("_id slug")
    .lean();
  const problemBySlug = new Map(
    problems.map((problem) => [problem.slug, problem._id]),
  );
  const missingSlugs = requestedSlugs.filter(
    (slug) => !problemBySlug.has(slug),
  );
  if (missingSlugs.length) {
    throw new Error(
      `Seed the problem bank before contests; missing: ${missingSlugs.join(", ")}.`,
    );
  }

  for (const contest of contests) {
    await Contest.updateOne(
      { title: contest.title },
      {
        $set: {
          title: contest.title,
          description: contest.description,
          startsAt: contest.startsAt,
          endsAt: contest.endsAt,
          problems: contest.slugs.map((slug) => problemBySlug.get(slug)),
          status: contest.status,
        },
      },
      { upsert: true },
    );
  }

  console.log(
    `Seeded ${contests.length} contests: ${contests.map(({ title }) => title).join(", ")}.`,
  );
} finally {
  await mongoose.disconnect();
}
