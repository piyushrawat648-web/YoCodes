import { Link } from "react-router-dom";
import { ArrowLeft, Trophy, MessageSquare } from "lucide-react";
import ProblemList from "../components/ProblemList";

export default function Home() {
  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <section className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[radial-gradient(ellipse_at_84%_8%,#ffb54712,transparent_32%),linear-gradient(135deg,#131c2c,#0d131f_72%)] p-6 shadow-2xl shadow-black/20 md:rounded-[26px] md:p-[clamp(32px,6vw,68px)]">
        <div className="inline-flex items-center rounded-full border border-cyan/20 bg-cyan/5 px-3 py-2 text-xs font-bold tracking-wide text-cyan">
          ✦ Your coding journey starts here
        </div>
        <h1 className="mt-6 max-w-185 font-display text-[clamp(40px,7vw,68px)] leading-[1.06] tracking-tighter">
          Practice. <span className="text-accent">Compete.</span>
          <br />
          Get better every day.
        </h1>
        <p className="max-w-162.5 text-[15px] leading-7 text-slate-300 md:text-[17px] md:leading-[1.75]">
          Solve hand-picked coding problems, join contests, and learn with a
          community of developers.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent bg-linear-to-br from-amber-200 to-accent px-4 py-2.5 text-sm font-bold text-stone-950 shadow-lg shadow-accent/15 transition hover:-translate-y-0.5"
            to="/problems"
          >
            Explore problems <ArrowLeft className="rotate-180" size={18} />
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stroke bg-white/5 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500 hover:bg-white/10"
            to="/contests"
          >
            View contests
          </Link>
        </div>
        <div className="mt-9 flex flex-wrap gap-x-10 gap-y-5 md:mt-12 md:gap-14">
          <div>
            <b className="block font-display text-2xl">100</b>
            <small className="mt-1 block text-xs text-slate-400">
              Original problems
            </small>
          </div>
          <div>
            <b className="block font-display text-2xl">03</b>
            <small className="mt-1 block text-xs text-slate-400">
              Difficulty levels
            </small>
          </div>
          <div>
            <b className="block font-display text-2xl">∞</b>
            <small className="mt-1 block text-xs text-slate-400">
              Ways to improve
            </small>
          </div>
        </div>
      </section>
      <div className="my-8 flex items-end justify-between gap-4 md:my-10">
        <div>
          <h2 className="mb-1.5 font-display text-xl tracking-tight md:text-2xl">
            Start practicing
          </h2>
          <p className="text-xs text-slate-400 md:text-sm">
            Pick a challenge and sharpen your skills.
          </p>
        </div>
        <Link
          to="/problems"
          className="text-sm font-bold text-cyan hover:text-cyan/80"
        >
          All problems →
        </Link>
      </div>
      <ProblemList limit={3} />
      <div className="my-8 flex items-end justify-between gap-4 md:my-10">
        <div>
          <h2 className="mb-1.5 font-display text-xl tracking-tight md:text-2xl">
            Community &amp; contests
          </h2>
          <p className="text-xs text-slate-400 md:text-sm">
            Learn together and challenge yourself.
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          className="group rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-6 transition hover:-translate-y-0.5 hover:border-slate-600 hover:bg-raised"
          to="/contests"
        >
          <Trophy className="size-6 text-accent" />
          <h3 className="mb-2 mt-4 font-bold">Contest Hub</h3>
          <p className="text-sm leading-relaxed text-slate-400">
            Join coding contests and track your progress.
          </p>
        </Link>
        <Link
          className="group rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-6 transition hover:-translate-y-0.5 hover:border-slate-600 hover:bg-raised"
          to="/discuss"
        >
          <MessageSquare className="size-6 text-accent" />
          <h3 className="mb-2 mt-4 font-bold">Discuss</h3>
          <p className="text-sm leading-relaxed text-slate-400">
            Share solutions, interview tips and questions.
          </p>
        </Link>
      </div>
    </main>
  );
}
