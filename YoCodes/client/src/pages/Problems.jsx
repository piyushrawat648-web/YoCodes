import { useState } from "react";
import { Search } from "lucide-react";
import ProblemList from "../components/ProblemList";

export default function Problems() {
  const [search, setSearch] = useState(""),
    [difficulty, setDifficulty] = useState("All"),
    [tab, setTab] = useState("All");
  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-[1120px] md:my-12 md:mb-[88px]">
      <div className="mb-6">
        <h1 className="mb-2 font-display text-4xl tracking-tight">Problems</h1>
        <p className="text-[15px] leading-relaxed text-slate-400">
          Practice, track progress, and level up your DSA skills.
        </p>
        <span className="mt-4 inline-flex rounded-xl border border-stroke bg-white/[0.03] px-3 py-2.5 text-xs text-slate-300">
          Tip: Use search + filters to find problems faster
        </span>
      </div>
      <section className="rounded-2xl border border-stroke bg-gradient-to-br from-surface to-[#0f1521] p-4 shadow-xl shadow-black/10 md:p-6">
        <div className="mb-4 flex gap-1 rounded-xl border border-stroke bg-[#0c111c] p-1">
          {["All", "Solved", "Unsolved"].map((t) => (
            <button
              className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-bold transition ${
                tab === t
                  ? "bg-[#252e3d] text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
          <label className="flex min-h-[46px] flex-1 items-center gap-2.5 rounded-xl border border-stroke bg-[#0c111c] px-3.5 text-slate-400 focus-within:border-slate-500 focus-within:ring-2 focus-within:ring-slate-400/10">
            <Search className="size-[17px] shrink-0" />
            <input
              className="w-full min-w-0 border-0 bg-transparent py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-0"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <select
            className="min-w-[138px] rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-400/10"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            {["All", "Easy", "Medium", "Hard"].map((x) => (
              <option>{x}</option>
            ))}
          </select>
        </div>
        <ProblemList search={search} difficulty={difficulty} tab={tab} />
      </section>
    </main>
  );
}
