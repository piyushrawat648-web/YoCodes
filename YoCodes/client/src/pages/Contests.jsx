import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Plus, Search, Trash2, X } from "lucide-react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import Stat from "../components/Stat";

function toLocalDateTime(timestamp) {
  const date = new Date(timestamp);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function Contests() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [problems, setProblems] = useState([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState(() =>
    toLocalDateTime(Date.now() + 86400000),
  );
  const [endsAt, setEndsAt] = useState(() =>
    toLocalDateTime(Date.now() + 93600000),
  );
  const [problemSearch, setProblemSearch] = useState("");
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let active = true;
    axios
      .get("/contests")
      .then((response) => {
        if (active) setItems(response.data);
      })
      .catch(() => {
        if (active) setError("Could not load contests. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setProblems([]);
      return undefined;
    }

    let active = true;
    axios
      .get("/problems")
      .then((response) => {
        if (active) setProblems(response.data);
      })
      .catch(() => {
        if (active) setFormError("Could not load problems for the contest.");
      });
    return () => {
      active = false;
    };
  }, [user]);

  const shown = items.filter(
    (contest) =>
      (filter === "All" || contest.status === filter) &&
      contest.title.toLowerCase().includes(q.toLowerCase()),
  );
  const availableProblems = problems.filter((problem) =>
    problem.title.toLowerCase().includes(problemSearch.toLowerCase()),
  );

  const toggleProblem = (problemId) => {
    setSelectedProblems((current) =>
      current.includes(problemId)
        ? current.filter((id) => id !== problemId)
        : [...current, problemId],
    );
  };

  const createContest = async (event) => {
    event.preventDefault();
    setFormError("");
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (end <= start) {
      setFormError("The contest end time must be after its start time.");
      return;
    }
    if (!selectedProblems.length) {
      setFormError("Select at least one problem for your contest.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await axios.post("/contests", {
        title,
        description,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        problems: selectedProblems,
      });
      setItems((current) => [data, ...current]);
      setTitle("");
      setDescription("");
      setSelectedProblems([]);
      setProblemSearch("");
      setFormOpen(false);
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message || "Could not create the contest.",
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteContest = async (contest) => {
    if (!window.confirm(`Delete "${contest.title}"? This cannot be undone.`)) {
      return;
    }

    setError("");
    setDeletingId(contest._id);
    try {
      await axios.delete(`/contests/${contest._id}`);
      setItems((current) =>
        current.filter((item) => item._id !== contest._id),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not delete the contest.",
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <section className="rounded-[22px] border border-white/10 bg-[radial-gradient(ellipse_at_84%_8%,#ffb54712,transparent_32%),linear-gradient(135deg,#131c2c,#0d131f_72%)] p-6 shadow-2xl shadow-black/20 md:rounded-[26px] md:p-[clamp(32px,6vw,68px)]">
        <div className="inline-flex rounded-full border border-cyan/20 bg-cyan/5 px-3 py-2 text-xs font-bold tracking-wide text-cyan">
          ✧ Competitive Arena
        </div>
        <h1 className="mb-2 mt-6 font-display text-[clamp(38px,5vw,50px)] tracking-tight">
          Contest Hub
        </h1>
        <p className="max-w-162.5 text-[15px] leading-7 text-slate-300 md:text-[17px]">
          Join coding contests, challenge the community, and host your own
          event.
        </p>
        <div className="mt-7 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">
          <Stat label="Total" value={items.length} />
          <Stat
            label="Live"
            value={items.filter((contest) => contest.status === "Live").length}
          />
          <Stat
            label="Upcoming"
            value={
              items.filter((contest) => contest.status === "Upcoming").length
            }
          />
          <Stat
            label="Ended"
            value={items.filter((contest) => contest.status === "Ended").length}
          />
        </div>
        <div className="mt-6">
          {user ? (
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-accent-light"
              onClick={() => {
                setFormOpen((open) => !open);
                setFormError("");
              }}
              type="button"
            >
              {formOpen ? <X size={17} /> : <Plus size={17} />}
              {formOpen ? "Close form" : "Host a contest"}
            </button>
          ) : (
            <Link
              className="inline-flex min-h-11 items-center rounded-xl border border-stroke bg-white/5 px-4 py-2.5 text-sm font-bold text-slate-100 transition hover:bg-white/10"
              to="/signin"
            >
              Sign in to host a contest
            </Link>
          )}
        </div>
      </section>

      {formOpen && user && (
        <form
          className="mt-5 grid gap-4 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-6"
          onSubmit={createContest}
        >
          <div>
            <h2 className="font-display text-xl">Create a contest</h2>
            <p className="mt-1 text-sm text-slate-400">
              You will be shown as the contest organizer.
            </p>
          </div>
          <input
            className="rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
            maxLength={120}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contest name"
            required
            value={title}
          />
          <textarea
            className="min-h-24 resize-y rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
            maxLength={2000}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Contest description"
            value={description}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs text-slate-400">
              Starts at
              <input
                className="rounded-xl border border-stroke bg-[#0c111c] px-3 py-2.5 text-sm text-slate-100"
                onChange={(event) => setStartsAt(event.target.value)}
                required
                type="datetime-local"
                value={startsAt}
              />
            </label>
            <label className="grid gap-1.5 text-xs text-slate-400">
              Ends at
              <input
                className="rounded-xl border border-stroke bg-[#0c111c] px-3 py-2.5 text-sm text-slate-100"
                onChange={(event) => setEndsAt(event.target.value)}
                required
                type="datetime-local"
                value={endsAt}
              />
            </label>
          </div>
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-200">
                Problems ({selectedProblems.length} selected)
              </label>
              <input
                className="rounded-lg border border-stroke bg-[#0c111c] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
                onChange={(event) => setProblemSearch(event.target.value)}
                placeholder="Filter problems"
                value={problemSearch}
              />
            </div>
            {formError && (
              <p className="m-0 text-sm text-rose-300">{formError}</p>
            )}
            <div className="max-h-60 overflow-y-auto rounded-xl border border-stroke bg-[#0c111c] p-2">
              {availableProblems.map((problem) => (
                <label
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm hover:bg-white/5"
                  key={problem._id}
                >
                  <input
                    checked={selectedProblems.includes(problem._id)}
                    onChange={() => toggleProblem(problem._id)}
                    type="checkbox"
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {problem.title}
                  </span>
                  <span className="text-xs text-slate-400">
                    {problem.difficulty}
                  </span>
                </label>
              ))}
              {!availableProblems.length && (
                <p className="p-3 text-sm text-slate-400">
                  No matching problems available.
                </p>
              )}
            </div>
          </div>
          <button
            className="inline-flex min-h-11 items-center justify-center justify-self-end rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-50"
            disabled={saving}
            type="submit"
          >
            {saving ? "Creating..." : "Create contest"}
          </button>
        </form>
      )}

      <section className="mt-5 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-4 md:p-6">
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
          <label className="flex min-h-11.5 flex-1 items-center gap-2.5 rounded-xl border border-stroke bg-[#0c111c] px-3.5 text-slate-400 focus-within:border-slate-500">
            <Search className="size-4.25 shrink-0" />
            <input
              className="w-full min-w-0 border-0 bg-transparent py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-0"
              placeholder="Search contests"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
          </label>
          <select
            className="min-w-34.5 rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            {["All", "Live", "Upcoming", "Ended", "Inactive"].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-rose-300">{error}</p>}
        {loading && <p className="text-sm text-slate-400">Loading contests...</p>}
      </section>

      <div className="mt-5 grid gap-4">
        {shown.map((contest) => (
          <article
            className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#101620] p-5 shadow-lg shadow-black/10 md:p-6"
            key={contest._id}
          >
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <span
                className={`inline-flex rounded-full border px-3 py-2 text-[11px] font-bold ${
                  contest.status === "Live"
                    ? "border-emerald-700 bg-emerald-950/60 text-emerald-300"
                    : contest.status === "Ended"
                      ? "border-slate-600 bg-slate-800 text-slate-200"
                      : "border-amber-700 bg-amber-950/50 text-amber-200"
                }`}
              >
                {contest.status === "Ended"
                  ? "🏆"
                  : contest.status === "Live"
                    ? "●"
                    : "🔒"}{" "}
                {contest.status}
              </span>
              <span className="text-sm text-slate-400">
                {contest.problems?.length || 0} problems
              </span>
            </div>
            <h2 className="mb-2 mt-5 font-display text-xl">{contest.title}</h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {contest.description || "No description provided."}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Organizer: {contest.owner?.name || "YoCodes"}
            </p>
            <div className="my-5 flex flex-wrap items-center gap-2 text-xs leading-relaxed text-slate-400">
              <Clock size={16} />
              <span>
                Start:{" "}
                {contest.startsAt
                  ? new Date(contest.startsAt).toLocaleString()
                  : "TBA"}
              </span>
              <span>
                End:{" "}
                {contest.endsAt
                  ? new Date(contest.endsAt).toLocaleString()
                  : "TBA"}
              </span>
            </div>
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white"
              to={`/contests/${contest._id}`}
            >
              {contest.status === "Ended" ? "View Results" : "View"}
            </Link>
            {user &&
              String(contest.owner?._id || contest.owner) ===
                String(user._id || user.id) && (
                <button
                  className="ml-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-900/80 bg-rose-950/40 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-950 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={deletingId === contest._id}
                  onClick={() => deleteContest(contest)}
                  type="button"
                >
                  <Trash2 size={15} />
                  {deletingId === contest._id ? "Deleting..." : "Delete"}
                </button>
              )}
          </article>
        ))}
        {!loading && !error && !shown.length && (
          <div className="p-8 text-center text-sm text-slate-400">
            No contests found.
          </div>
        )}
      </div>
    </main>
  );
}
