import mongoose from "mongoose";
import { Contest, Problem } from "../models/index.js";

function getContestStatus(contest) {
  const now = Date.now();
  const startsAt = new Date(contest.startsAt).getTime();
  const endsAt = new Date(contest.endsAt).getTime();

  if (Number.isFinite(endsAt) && endsAt <= now) return "Ended";
  if (Number.isFinite(startsAt) && Number.isFinite(endsAt)) {
    if (startsAt <= now) return "Live";
    return "Upcoming";
  }
  return contest.status || "Upcoming";
}

function serializeContest(contest) {
  return { ...contest.toObject(), status: getContestStatus(contest) };
}

export async function listContests(_req, res) {
  const contests = await Contest.find()
    .populate("problems", "title slug difficulty")
    .populate("owner", "name")
    .sort({ startsAt: -1 });
  res.json(contests.map(serializeContest));
}

export async function getContest(req, res) {
  const contest = await Contest.findById(req.params.id).populate(
    "problems",
    "title slug difficulty",
  ).populate("owner", "name");
  if (!contest) return res.status(404).json({ message: "Contest not found." });
  res.json(serializeContest(contest));
}

export async function deleteContest(req, res) {
  const contest = await Contest.findById(req.params.id);
  if (!contest) return res.status(404).json({ message: "Contest not found." });
  if (!contest.owner || String(contest.owner) !== String(req.user._id)) {
    return res
      .status(403)
      .json({ message: "Only the contest organizer can delete it." });
  }

  await contest.deleteOne();
  res.json({ message: "Contest deleted." });
}

export async function createContest(req, res) {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string"
      ? req.body.description.trim()
      : "";
  const startsAt = new Date(req.body.startsAt);
  const endsAt = new Date(req.body.endsAt);
  const problemIds = Array.isArray(req.body.problems)
    ? [...new Set(req.body.problems)]
    : [];

  if (!title) {
    return res.status(400).json({ message: "Contest title is required." });
  }
  if (title.length > 120 || description.length > 2000) {
    return res.status(400).json({
      message: "Title must be at most 120 characters and description 2000.",
    });
  }
  if (
    Number.isNaN(startsAt.getTime()) ||
    Number.isNaN(endsAt.getTime()) ||
    endsAt <= startsAt
  ) {
    return res.status(400).json({
      message: "Choose valid start and end times; the end must be later.",
    });
  }
  if (!problemIds.length || problemIds.some((id) => !mongoose.isValidObjectId(id))) {
    return res.status(400).json({
      message: "Select at least one valid problem for the contest.",
    });
  }

  const activeProblemCount = await Problem.countDocuments({
    _id: { $in: problemIds },
    active: true,
  });
  if (activeProblemCount !== problemIds.length) {
    return res.status(400).json({
      message: "One or more selected problems are unavailable.",
    });
  }

  const contest = await Contest.create({
    title,
    description,
    startsAt,
    endsAt,
    problems: problemIds,
    owner: req.user._id,
    status: "Upcoming",
  });
  await contest.populate([
    { path: "problems", select: "title slug difficulty" },
    { path: "owner", select: "name" },
  ]);
  res.status(201).json(serializeContest(contest));
}
