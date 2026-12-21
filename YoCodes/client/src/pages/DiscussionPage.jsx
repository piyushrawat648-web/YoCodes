import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import { io } from "socket.io-client";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import WorldChat from "../components/WorldChat";

function addComment(discussion, comment) {
  if (!discussion) return discussion;
  const comments = discussion.comments || [];
  if (comments.some((existing) => String(existing._id) === String(comment._id))) {
    return discussion;
  }
  return { ...discussion, comments: [...comments, comment] };
}

export default function DiscussionPage() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { user } = useAuth(),
    userId = user?._id || user?.id,
    [d, setD] = useState(null),
    [comment, setComment] = useState(""),
    [loadError, setLoadError] = useState(""),
    [actionError, setActionError] = useState(""),
    [deleting, setDeleting] = useState(false),
    [liveStatus, setLiveStatus] = useState("Sign in for live updates.");

  useEffect(() => {
    let active = true;
    setD(null);
    setLoadError("");
    axios
      .get(`/discussions/${id}`)
      .then((r) => {
        if (active) setD(r.data);
      })
      .catch(() => {
        if (active) setLoadError("Could not load this discussion.");
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!userId) {
      setLiveStatus("Sign in for live updates.");
      return undefined;
    }

    let active = true;
    setLiveStatus("Connecting to live updates...");
    const socket = io(
      new URL(axios.defaults.baseURL, window.location.origin).origin,
      {
        auth: { token: localStorage.getItem("cb_token") },
        reconnectionAttempts: 5,
      },
    );

    socket.on("connect", () => {
      socket.emit("discussion:join", { discussionId: id }, (response) => {
        if (active) {
          setLiveStatus(
            response?.ok
              ? "Live likes and comments are on."
              : response?.message || "Live updates are unavailable.",
          );
        }
      });
    });
    socket.on("disconnect", () => {
      if (active) setLiveStatus("Reconnecting to live updates...");
    });
    socket.on("connect_error", () => {
      if (active) setLiveStatus("Live updates are unavailable.");
    });
    socket.on("discussion:likes", (update) => {
      if (update.discussionId !== id) return;
      setD((current) => {
        if (!current) return current;
        const likes = current.likes || [];
        const alreadyLiked = likes.some(
          (likeId) => String(likeId?._id || likeId) === update.userId,
        );
        if (update.liked && !alreadyLiked) {
          return { ...current, likes: [...likes, update.userId] };
        }
        if (!update.liked && alreadyLiked) {
          return {
            ...current,
            likes: likes.filter(
              (likeId) => String(likeId?._id || likeId) !== update.userId,
            ),
          };
        }
        return current;
      });
    });
    socket.on("discussion:comment", (update) => {
      if (update.discussionId === id) {
        setD((current) => addComment(current, update.comment));
      }
    });
    socket.on("discussion:deleted", (update) => {
      if (active && update.discussionId === id) {
        navigate("/discuss", { replace: true });
      }
    });

    return () => {
      active = false;
      socket.emit("discussion:leave");
      socket.disconnect();
    };
  }, [id, navigate, userId]);

  const like = async () => {
    setActionError("");
    try {
      const { data } = await axios.post(`/discussions/${id}/like`);
      setD((current) => {
        if (!current) return current;
        const likes = (current.likes || []).filter(
          (likeId) => String(likeId?._id || likeId) !== String(userId),
        );
        return {
          ...current,
          likes: data.liked ? [...likes, String(userId)] : likes,
        };
      });
    } catch (error) {
      setActionError(error.response?.data?.message || "Could not update like.");
    }
  };
  const add = async (e) => {
    e.preventDefault();
    setActionError("");
    try {
      const { data } = await axios.post(`/discussions/${id}/comments`, {
        body: comment,
      });
      const newComment = data.comments?.[data.comments.length - 1];
      if (newComment) {
        setD((current) => addComment(current, newComment));
      }
      setComment("");
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Could not post your comment.",
      );
    }
  };
  const remove = async () => {
    if (!window.confirm("Delete this discussion post? This cannot be undone.")) {
      return;
    }
    setActionError("");
    setDeleting(true);
    try {
      await axios.delete(`/discussions/${id}`);
      navigate("/discuss", { replace: true });
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Could not delete this post.",
      );
      setDeleting(false);
    }
  };
  const isOwner =
    d &&
    userId &&
    String(d.author?._id || d.author) === String(userId);

  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <Link
        to="/discuss"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white"
      >
        ← Back to discussions
      </Link>
      <WorldChat user={user} />
      {loadError ? (
        <p className="text-sm text-slate-400">{loadError}</p>
      ) : !d ? (
        <p className="text-sm text-slate-400">Loading discussion...</p>
      ) : (
        <section className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-7">
          <span className="inline-flex rounded-full border border-cyan/20 bg-cyan/5 px-3 py-2 text-xs font-bold text-cyan">
            {d.category}
          </span>
          <h1 className="mb-2 mt-4 font-display text-3xl tracking-tight">
            {d.title}
          </h1>
          <p className="text-sm text-slate-400">
            By {d.author?.name || "Member"}
          </p>
          <p className="my-5 whitespace-pre-wrap text-sm leading-7 text-slate-300">
            {d.body}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-stroke bg-white/5 px-4 py-2 text-sm font-bold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 ${
                d.likes?.some(
                  (likeId) =>
                    String(likeId?._id || likeId) === String(userId),
                )
                  ? "text-rose-300"
                  : "text-slate-200"
              }`}
              onClick={like}
              disabled={!user}
              title={user ? "Like or unlike this post" : "Sign in to like"}
            >
              <Heart size={16} /> {d.likes?.length || 0} Likes
            </button>
            {isOwner && (
              <button
                type="button"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-900 bg-rose-950/40 px-4 py-2 text-sm font-bold text-rose-200 transition hover:bg-rose-900/50 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={remove}
                disabled={deleting}
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete post"}
              </button>
            )}
          </div>
          <h3 className="mb-2 mt-8 font-display text-lg">
            Comments ({d.comments?.length || 0})
          </h3>
          <p className="mb-3 text-xs text-slate-500">{liveStatus}</p>
          {actionError && (
            <p className="mb-3 text-sm text-danger">{actionError}</p>
          )}
          {d.comments?.map((c) => (
            <div className="border-b border-stroke py-3 text-sm" key={c._id}>
              <b>{c.author?.name || "Member"}</b>
              <p className="mb-0 mt-2 leading-relaxed text-slate-300">
                {c.body}
              </p>
            </div>
          ))}
          {user ? (
            <form
              onSubmit={add}
              className="mt-5 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                className="min-w-0 flex-1 rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                required
              />
              <button className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white">
                Comment
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-slate-400">Sign in to comment.</p>
          )}
        </section>
      )}
    </main>
  );
}
