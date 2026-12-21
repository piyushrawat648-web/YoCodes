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
  const [challengeId, setChallengeId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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
    setNotice("");

    try {
      if (challengeId) {
        const response = await axios.post("/auth/verify-otp", {
          challengeId,
          code,
        });
        finishSignIn(response);
      } else {
        const response = await axios.post(
          `/auth/${mode === "login" ? "login" : "register"}`,
          { name, email, password },
        );
        if (response.data.requiresOtp) {
          setChallengeId(response.data.challengeId);
          setNotice(response.data.message);
        } else {
          finishSignIn(response);
        }
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Authentication failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  const backToCredentials = () => {
    setChallengeId("");
    setCode("");
    setError("");
    setNotice("");
  };

  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center px-4 py-10">
      <form
        className="w-full max-w-130 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-6 shadow-2xl shadow-black/20 md:p-9"
        onSubmit={submit}
      >
        <h1 className="mb-2 font-display text-3xl tracking-tight">
          {challengeId
            ? "Verify your email"
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-slate-400">
          {challengeId
            ? "Enter the 6-digit code we sent to your email address."
            : mode === "login"
              ? "Welcome back. Practice and climb the leaderboard."
              : "Join YoCodes and start your coding journey."}
        </p>
        {mode === "register" && !challengeId && (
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
            disabled={Boolean(challengeId)}
          />
        </label>
        {!challengeId && (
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
        )}
        {challengeId && (
          <label className="my-4 block text-sm font-semibold text-slate-300">
            Email verification code
            <input
              className="mt-2 block w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm tracking-[0.3em] text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
            />
          </label>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
        {notice && <p className="text-sm text-emerald-300">{notice}</p>}
        <button
          disabled={busy}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white disabled:opacity-60"
        >
          {busy
            ? "Please wait..."
            : challengeId
              ? "Verify code"
              : mode === "login"
                ? "Sign in"
                : "Sign up"}
        </button>
        {mode === "login" && !challengeId && (
          <Link
            className="mt-4 block text-center text-sm font-semibold text-accent-light hover:text-white"
            to="/reset-password"
          >
            Forgot password?
          </Link>
        )}
        {challengeId && (
          <button
            className="mt-4 w-full text-center text-sm font-semibold text-accent-light hover:text-white"
            type="button"
            onClick={backToCredentials}
          >
            Back
          </button>
        )}
        {!challengeId && (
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
        )}
      </form>
    </main>
  );
}
