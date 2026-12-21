import { Discussion } from "../models/index.js";

export async function listDiscussions(req, res) {
  const discussions = await Discussion.find()
    .populate("author", "name")
    .sort({ createdAt: -1 });
  res.json(discussions);
}

export async function createDiscussion(req, res) {
  if (!req.body.title?.trim() || !req.body.body?.trim()) {
    return res.status(400).json({ message: "Title and details are required." });
  }
  const discussion = await Discussion.create({
    title: req.body.title,
    body: req.body.body,
    category: req.body.category || "General",
    author: req.user._id,
  });
  res.status(201).json(await discussion.populate("author", "name"));
}

export async function getDiscussion(req, res) {
  const discussion = await Discussion.findById(req.params.id)
    .populate("author", "name")
    .populate("comments.author", "name");
  if (!discussion)
    return res.status(404).json({ message: "Discussion not found." });
  res.json(discussion);
}

export async function deleteDiscussion(req, res) {
  const discussion = await Discussion.findById(req.params.id);
  if (!discussion)
    return res.status(404).json({ message: "Discussion not found." });
  if (!discussion.author.equals(req.user._id)) {
    return res.status(403).json({ message: "Only the post author can delete it." });
  }

  const discussionId = String(discussion._id);
  await discussion.deleteOne();
  req.app.get("io")
    ?.to(`discussion:${discussionId}`)
    .emit("discussion:deleted", { discussionId });
  res.json({ message: "Discussion deleted." });
}

export async function toggleDiscussionLike(req, res) {
  const discussion = await Discussion.findById(req.params.id);
  if (!discussion)
    return res.status(404).json({ message: "Discussion not found." });
  const liked = discussion.likes.some((id) => id.equals(req.user._id));
  discussion.likes = liked
    ? discussion.likes.filter((id) => !id.equals(req.user._id))
    : [...discussion.likes, req.user._id];
  await discussion.save();
  const result = {
    discussionId: String(discussion._id),
    userId: String(req.user._id),
    likes: discussion.likes.length,
    liked: !liked,
  };
  req.app.get("io")
    ?.to(`discussion:${discussion._id}`)
    .emit("discussion:likes", result);
  res.json(result);
}

export async function addDiscussionComment(req, res) {
  const discussion = await Discussion.findById(req.params.id);
  if (!discussion)
    return res.status(404).json({ message: "Discussion not found." });
  if (!req.body.body?.trim())
    return res.status(400).json({ message: "Comment is required." });
  discussion.comments.push({ author: req.user._id, body: req.body.body });
  await discussion.save();
  await discussion.populate("comments.author", "name");
  const comment = discussion.comments[discussion.comments.length - 1].toObject();
  req.app.get("io")
    ?.to(`discussion:${discussion._id}`)
    .emit("discussion:comment", {
      discussionId: String(discussion._id),
      comment,
    });
  res.json(discussion);
}
