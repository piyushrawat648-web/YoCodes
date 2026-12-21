import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

export default function ProblemList({
  search = "",
  difficulty = "All",
  tab = "All",
  limit,
}) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [solvedSlugs, setSolvedSlugs] = useState([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!user) {
      setItems([]);
      setErr("");
      return;
    }
    let cancelled = false;
    axios
      .get("/problems", { params: { search, difficulty } })
      .then((r) => {
        if (!cancelled) setItems(r.data);
      })
      .catch(() => {
        if (!cancelled)
          setErr("Could not load problems. Start the API and seed the database.");
      });
    return () => {
      cancelled = true;
    };
  }, [search, difficulty, user]);

  useEffect(() => {
    if (!user || tab === "All") {
      setSolvedSlugs([]);
      return;
    }
    let cancelled = false;
    axios
      .get("/submissions/me/solved")
      .then((r) => {
        if (!cancelled) setSolvedSlugs(r.data);
      })
      .catch(() => {
        if (!cancelled) setErr("Could not load your solved problems.");
      });
    return () => {
      cancelled = true;
    };
  }, [tab, user]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-stroke bg-[#111824] p-6 text-center">
        <p className="text-sm text-slate-300">
          Sign in to browse and solve the problem set.
        </p>
        <Link
          className="mt-4 inline-flex rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-stone-950"
          to="/signin"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const filtered =
    tab === "All"
      ? items
      : items.filter((problem) =>
          tab === "Solved"
            ? solvedSlugs.includes(problem.slug)
            : !solvedSlugs.includes(problem.slug),
        );
  const shown = limit ? filtered.slice(0, limit) : filtered;
  return (
    <div className="overflow-hidden rounded-2xl border border-stroke">
      {err && <p className="p-5 text-sm text-slate-400">{err}</p>}
      {shown.map((p, i) => (
        <Link
          to={`/problems/${p.slug}`}
          className="flex min-h-18.5 items-center gap-3 border-b border-slate-800 bg-[#111824] px-3.5 py-4 transition hover:bg-[#182232] md:gap-4 md:px-5"
          key={p._id}
        >
          <span className="size-2 shrink-0 rounded-full bg-slate-500 ring-4 ring-slate-500/10" />
          <div className="min-w-0 flex-1">
            <b className="block truncate text-sm">{p.title}</b>
            <small className="mt-1 block text-[11px] text-slate-500">
              #{p.slug}
            </small>
          </div>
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
          <span className="ml-auto shrink-0 text-xs font-semibold text-slate-300">
            Solve →
          </span>
        </Link>
      ))}
      {!shown.length && !err && (
        <div className="p-8 text-center text-sm text-slate-400">
          No matching problems found.
        </div>
      )}
    </div>
  );
}
