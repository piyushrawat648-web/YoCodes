import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Stat from "../components/Stat";
import { useAuth } from "../hooks/useAuth";

export default function Profile() {
  const { user, logout } = useAuth(),
    [data, setData] = useState(null),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    if (user)
      axios
        .get("/profile/me")
        .then((r) => setData(r.data))
        .catch(() => {});
  }, [user]);
  if (!user)
    return (
      <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
        <section className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-7">
          <h1 className="font-display text-3xl">Profile</h1>
          <p className="text-sm text-slate-400">
            Please sign in to view your progress.
          </p>
          <Link
            to="/signin"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950"
          >
            Sign in
          </Link>
        </section>
      </main>
    );
  const del = async () => {
    if (confirm("Permanently delete your account and related data?")) {
      await axios.delete("/profile/me");
      logout();
    }
  };
  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <section className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-8">
        <div className="flex items-center gap-4">
          <div className="grid size-16 place-items-center rounded-2xl bg-amber-900/50 text-2xl font-extrabold text-amber-200">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="font-display text-xl">{user.name}</h2>
            <p className="my-1 text-sm text-slate-400">{user.email}</p>
            <span className="inline-flex rounded-full border border-stroke px-2.5 py-1 text-[11px] text-slate-300">
              Role: {user.role}
            </span>
          </div>
        </div>
        <div className="my-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Solved" value={data?.stats?.solved ?? "…"} />
          <Stat label="Easy" value={data?.stats?.Easy ?? "…"} />
          <Stat label="Medium" value={data?.stats?.Medium ?? "…"} />
          <Stat label="Hard" value={data?.stats?.Hard ?? "…"} />
        </div>
        <Link
          to="/reset-password"
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-amber-700 bg-amber-950/50 px-4 py-2 text-sm font-bold text-amber-200 transition hover:bg-amber-900/50"
        >
          Reset Password
        </Link>
        <button
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-rose-800 bg-rose-950/50 px-4 py-2 text-sm font-bold text-rose-200 transition hover:bg-rose-900/50"
          onClick={del}
        >
          Delete account
        </button>
      </section>
      <section className="mt-4 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-7">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl">Progress</h2>
          <span className="text-sm text-slate-400">User Activity</span>
        </div>
        <Stat label="Solved" value={data?.stats?.solved ?? 0} />
        <h3 className="mb-2 mt-6 font-display text-base">Recent submissions</h3>
        {data?.recent?.length ? (
          data.recent.map((s) => (
            <div
              className="flex justify-between gap-3 border-b border-stroke py-3 text-sm"
              key={s._id}
            >
              <b>{s.problem?.title || "Problem"}</b>
              <span>{s.status}</span>
            </div>
          ))
        ) : (
          <p className="text-sm leading-relaxed text-slate-400">
            No submissions yet. Solve a problem to start tracking progress.
          </p>
        )}
      </section>
    </main>
  );
}
