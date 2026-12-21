import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

export default function AuthPage({ mode }) {
  const { setUser } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const finishSignIn = (response) => {
    localStorage.setItem("cb_token", response.data.token);
    setUser(response.data.user);
    nav("/profile");
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await axios.post(
        `/auth/${mode === "login" ? "login" : "register"}`,
        { name, email, password },
      );
      finishSignIn(response);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Authentication failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center px-4 py-10">
      <form
        className="w-full max-w-130 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-6 shadow-2xl shadow-black/20 md:p-9"
        onSubmit={submit}
      >
        <h1 className="mb-2 font-display text-3xl tracking-tight">
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-slate-400">
          {mode === "login"
            ? "Welcome back. Practice and climb the leaderboard."
            : "Join YoCodes and start your coding journey."}
        </p>
        {mode === "register" && (
          <label className="my-4 block text-sm font-semibold text-slate-300">
            Name
            <input
              className="mt-2 block w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>
        )}
        <label className="my-4 block text-sm font-semibold text-slate-300">
          Email
          <input
            className="mt-2 block w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none disabled:opacity-70"
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className="my-4 block text-sm font-semibold text-slate-300">
          Password
          <input
            className="mt-2 block w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
            required
            minLength="8"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
          />
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button
          disabled={busy}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white disabled:opacity-60"
        >
          {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Sign up"}
        </button>
        {mode === "login" && (
          <Link
            className="mt-4 block text-center text-sm font-semibold text-accent-light hover:text-white"
            to="/reset-password"
          >
            Forgot password?
          </Link>
        )}
        <p className="mt-6 text-center text-sm text-slate-400">
          {mode === "login"
            ? "Don't have an account? "
            : "Already have an account? "}
          <Link
            className="font-bold text-accent-light"
            to={mode === "login" ? "/signup" : "/signin"}
          >
            {mode === "login" ? "Create one" : "Sign in"}
          </Link>
        </p>
      </form>
    </main>
  );
}
