import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (!codeSent) {
        const response = await axios.post("/auth/forgot-password", { email });
        setCodeSent(true);
        setNotice(response.data.message);
      } else {
        const response = await axios.post("/auth/reset-password", {
          email,
          code,
          password,
        });
        setComplete(true);
        setNotice(response.data.message);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not reset password.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center px-4 py-10">
      <section className="w-full max-w-130 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-6 shadow-2xl shadow-black/20 md:p-9">
        <h1 className="mb-2 font-display text-3xl tracking-tight">
          {complete ? "Password updated" : "Reset password"}
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-slate-400">
          {complete
            ? "Your password has been changed."
            : codeSent
              ? "Enter the 6-digit code sent to your email and choose a new password."
              : "Enter your account email and we’ll send you a one-time reset code."}
        </p>
        {complete ? (
          <Link
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white"
            to="/signin"
          >
            Go to sign in
          </Link>
        ) : (
          <form className="grid gap-4" onSubmit={submit}>
            <label className="block text-sm font-semibold text-slate-300">
              Email
              <input
                className="mt-2 block w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none disabled:opacity-70"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                disabled={codeSent}
              />
            </label>
            {codeSent && (
              <>
                <label className="block text-sm font-semibold text-slate-300">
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
                <label className="block text-sm font-semibold text-slate-300">
                  New password
                  <input
                    className="mt-2 block w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                    required
                    minLength={8}
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                  />
                </label>
              </>
            )}
            {error && <p className="text-sm text-danger">{error}</p>}
            {notice && <p className="text-sm text-emerald-300">{notice}</p>}
            <button
              disabled={busy}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white disabled:opacity-60"
            >
              {busy
                ? "Please wait..."
                : codeSent
                  ? "Confirm code and reset password"
                  : "Send reset code"}
            </button>
          </form>
        )}
        <Link
          className="mt-5 block text-center text-sm font-semibold text-accent-light hover:text-white"
          to="/signin"
        >
          Back to sign in
        </Link>
      </section>
    </main>
  );
}
