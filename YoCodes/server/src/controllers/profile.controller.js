import { ChatMessage, Discussion, Submission, User } from "../models/index.js";

export async function getMyProfile(req, res) {
  const acceptedSubmissions = await Submission.find({
    user: req.user._id,
    status: "Accepted",
  }).populate("problem", "difficulty");
  const uniqueSolvedProblems = new Map();
  acceptedSubmissions.forEach((submission) => {
    uniqueSolvedProblems.set(
      String(submission.problem?._id),
      submission.problem?.difficulty,
    );
  });
  const stats = {
    solved: uniqueSolvedProblems.size,
    Easy: 0,
    Medium: 0,
    Hard: 0,
  };
  for (const difficulty of uniqueSolvedProblems.values()) {
    if (stats[difficulty] !== undefined) stats[difficulty]++;
  }
  const recent = await Submission.find({ user: req.user._id })
    .populate("problem", "title slug")
    .sort({ createdAt: -1 })
    .limit(10);
  res.json({ user: req.user, stats, recent });
}

export async function deleteMyProfile(req, res) {
  await Promise.all([
    Submission.deleteMany({ user: req.user._id }),
    Discussion.deleteMany({ author: req.user._id }),
    ChatMessage.deleteMany({ user: req.user._id }),
    User.findByIdAndDelete(req.user._id),
  ]);
  res.json({ message: "Account deleted." });
}
