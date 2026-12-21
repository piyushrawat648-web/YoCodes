import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Code2,
  Menu,
  X,
  ChevronDown,
  BookOpen,
  Trophy,
  MessageSquare,
  User as UserIcon,
  LogOut,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(false);
  const nav = [
    ["Problems", "/problems", BookOpen],
    ["Contests", "/contests", Trophy],
    ["Discuss", "/discuss", MessageSquare],
  ];

  return (
    <>
      <header className="sticky top-0 z-20 flex h-19 items-center gap-3 border-b border-white/10 bg-[#090d17]/95 px-4 backdrop-blur-xl md:gap-7 md:px-[5vw]">
        <button
          className="grid size-10 place-items-center rounded-xl border border-stroke bg-raised text-white md:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <Link
          to="/"
          className="flex min-w-0 flex-1 items-center gap-2.5 md:min-w-51.25 md:flex-none"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] border border-amber-200/30 bg-linear-to-br from-amber-200 to-accent text-stone-950 shadow-lg shadow-accent/15 md:size-10.75">
            <Code2 />
          </span>
          <span>
            <b className="block font-display text-base tracking-tight md:text-lg">
              YoCodes
            </b>
            <small className="mt-0.5 block text-[10px] text-slate-400 md:text-[11px]">
              Practice &amp; Compete
            </small>
          </span>
        </Link>
        <nav className="hidden h-full flex-1 items-center gap-1 md:flex">
          {nav.map(([name, path, Icon]) => (
            <NavLink
              to={path}
              key={path}
              className={({ isActive }) =>
                `relative flex h-10.5 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-white/5 hover:text-white ${
                  isActive
                    ? "text-white after:absolute after:inset-x-3 after:-bottom-4.25 after:h-0.5 after:rounded after:bg-accent"
                    : "text-slate-400"
                }`
              }
            >
              <Icon size={17} />
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="relative ml-auto flex gap-2">
          {user ? (
            <>
              <button
                className="flex items-center gap-2.5 rounded-xl border border-stroke bg-raised p-1.5 pr-2.5 text-white"
                onClick={() => setProfile(!profile)}
              >
                <span className="grid size-7.75 place-items-center rounded-lg bg-amber-900/50 font-extrabold text-amber-200">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </span>
                <ChevronDown size={17} />
              </button>
              {profile && (
                <div className="absolute right-0 top-13 w-47.5 rounded-2xl border border-slate-700 bg-[#111724] p-1.5 shadow-2xl shadow-black/50">
                  <Link
                    className="flex w-full items-center gap-2.5 rounded-lg p-2.5 text-sm text-slate-200 hover:bg-white/5"
                    to="/profile"
                    onClick={() => setProfile(false)}
                  >
                    <UserIcon size={17} />
                    Profile
                  </Link>
                  <button
                    className="flex w-full items-center gap-2.5 rounded-lg p-2.5 text-left text-sm text-slate-200 hover:bg-white/5"
                    onClick={() => {
                      logout();
                      setProfile(false);
                    }}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <Link
                className="inline-flex min-h-9 items-center justify-center rounded-xl border border-stroke bg-white/5 px-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10 md:px-3.5 md:text-sm"
                to="/signin"
              >
                Sign in
              </Link>
              <Link
                className="inline-flex min-h-9 items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-2.5 text-xs font-bold text-slate-950 transition hover:bg-white md:px-3.5 md:text-sm"
                to="/signup"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>
      {open && (
        <div className="fixed inset-x-0 top-17.5 z-19 grid gap-1 border-b border-stroke bg-[#0b101c] px-4 py-3 shadow-xl shadow-black/30 md:hidden">
          {nav.map(([name, path, Icon]) => (
            <NavLink
              className={({ isActive }) =>
                `flex min-h-10.75 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold transition hover:bg-white/5 ${
                  isActive ? "bg-white/5 text-white" : "text-slate-400"
                }`
              }
              onClick={() => setOpen(false)}
              to={path}
              key={path}
            >
              <Icon size={18} />
              {name}
            </NavLink>
          ))}
        </div>
      )}
    </>
  );
}
