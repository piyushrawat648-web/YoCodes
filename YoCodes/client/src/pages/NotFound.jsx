import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-[78vh] flex-col items-center justify-center px-5 py-9 text-center">
      <strong className="font-display text-[clamp(90px,18vw,160px)] leading-none text-accent">
        404
      </strong>
      <div className="mt-4 text-5xl">🤔</div>
      <h1 className="mt-4 font-display text-3xl">Oops! Page Not Found</h1>
      <p className="max-w-[600px] text-sm leading-7 text-slate-400">
        The page you're looking for doesn't exist or may have been moved. Even
        the best coders hit a wrong route sometimes.
      </p>
      <Link
        className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent bg-gradient-to-br from-amber-200 to-accent px-4 py-2.5 text-sm font-bold text-stone-950"
        to="/"
      >
        🏠 Go Home
      </Link>
    </main>
  );
}
