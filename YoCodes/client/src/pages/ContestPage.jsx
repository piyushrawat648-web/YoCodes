import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

export default function ContestPage() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { user } = useAuth(),
    [c, setC] = useState(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    axios
      .get(`/contests/${id}`)
      .then((r) => setC(r.data))
      .catch(() => setError("Could not load this contest."));
  }, [id]);

  const deleteContest = async () => {
    if (!window.confirm(`Delete "${c.title}"? This cannot be undone.`)) return;
    setError("");
    setDeleting(true);
    try {
      await axios.delete(`/contests/${id}`);
      navigate("/contests", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not delete the contest.",
      );
      setDeleting(false);
    }
  };

  if (!c)
    return (
      <main className="mx-auto my-8 w-[91vw] max-w-280 text-slate-400 md:my-12">
        {error || "Loading contest..."}
      </main>
    );
  const isOwner =
    user &&
    String(c.owner?._id || c.owner) === String(user._id || user.id);
  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <Link
        to="/contests"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white"
      >
        <ArrowLeft size={17} /> All contests
      </Link>
      <section className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-7">
        <span className="inline-flex rounded-full border border-amber-700 bg-amber-950/50 px-3 py-2 text-xs font-bold text-amber-200">
          {c.status}
        </span>
        <h1 className="mb-2 mt-4 font-display text-3xl tracking-tight">
          {c.title}
        </h1>
        <p className="mb-4 text-sm text-slate-400">
          Organizer: {c.owner?.name || "YoCodes"}
        </p>
        <p className="leading-relaxed text-slate-300">{c.description}</p>
        {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
        {isOwner && (
          <button
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-rose-900/80 bg-rose-950/40 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-950 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={deleting}
            onClick={deleteContest}
            type="button"
          >
            <Trash2 size={15} />
            {deleting ? "Deleting..." : "Delete contest"}
          </button>
        )}
        <h2 className="mb-3 mt-8 font-display text-xl">
          Problems ({c.problems?.length || 0})
        </h2>
        {c.problems?.map((p) => (
          <Link
            className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-stroke bg-[#111824] px-4 py-4 transition hover:bg-[#182232]"
            to={`/problems/${p.slug}`}
            key={p._id}
          >
            <b className="text-sm">{p.title}</b>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                p.difficulty === "Easy"
                  ? "border-emerald-700 bg-emerald-950/60 text-emerald-300"
                  : p.difficulty === "Medium"
                    ? "border-amber-700 bg-amber-950/50 text-amber-200"
                    : "border-rose-800 bg-rose-950/50 text-rose-300"
              }`}
            >
              {p.difficulty}
            </span>
          </Link>
        ))}
        <h2 className="mb-2 mt-8 font-display text-xl">Leaderboard</h2>
        <p className="text-sm leading-relaxed text-slate-400">
          Contest leaderboard is ready for integration with timed contest
          submissions and scoring.
        </p>
      </section>
    </main>
  );
}
