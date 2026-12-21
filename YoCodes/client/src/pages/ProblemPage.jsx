import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Play, Send, ArrowLeft, Terminal } from "lucide-react";
import Editor from "@monaco-editor/react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

const difficultyStyles = {
  Easy: "border-emerald-700 bg-emerald-950/60 text-emerald-300",
  Medium: "border-amber-700 bg-amber-950/50 text-amber-200",
  Hard: "border-rose-800 bg-rose-950/50 text-rose-300",
};

export default function ProblemPage() {
  const { slug } = useParams(),
    { user } = useAuth();
  const [p, setP] = useState(null),
    [lang, setLang] = useState("javascript"),
    [code, setCode] = useState(""),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [history, setHistory] = useState([]);
  useEffect(() => {
    axios.get(`/problems/${slug}`).then((r) => {
      setP(r.data);
      setCode(
        r.data.starterCode?.get?.("javascript") ||
          r.data.starterCode?.javascript ||
          "// Write your solution here",
      );
    });
  }, [slug]);
  useEffect(() => {
    if (user)
      axios
        .get("/submissions/me")
        .then((r) =>
          setHistory(
            r.data.filter((x) => x.problem?.slug === slug).slice(0, 5),
          ),
        )
        .catch(() => {});
  }, [user, slug]);
  const changeLang = (l) => {
    setLang(l);
    const s = p?.starterCode;
    setCode(s?.get?.(l) || s?.[l] || "// Write your solution here");
  };
  const execute = async (submit) => {
    if (!user) {
      setResult({
        status: "Sign in required",
        message: "Please sign in to run or submit.",
      });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const r = await axios.post(
        `/problems/${p._id}/${submit ? "submit" : "run"}`,
        { sourceCode: code, language: lang },
      );
      setResult(r.data.result || r.data);
      if (submit && r.data.submission) {
        setHistory((previous) =>
          [
            r.data.submission,
            ...previous.filter((item) => item._id !== r.data.submission._id),
          ].slice(0, 5),
        );
      }
    } catch (e) {
      const responseData = e.response?.data;
      if (submit && responseData?.submission) {
        setHistory((previous) =>
          [
            responseData.submission,
            ...previous.filter(
              (item) => item._id !== responseData.submission._id,
            ),
          ].slice(0, 5),
        );
      }
      setResult(
        responseData?.result || {
          status: responseData?.status || "Error",
          message: responseData?.message || "Request failed",
        },
      );
    } finally {
      setBusy(false);
    }
  };
  if (!p)
    return (
      <main className="mx-auto my-8 w-[91vw] max-w-280 text-sm text-slate-400 md:my-12">
        <p>Loading problem...</p>
      </main>
    );
  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <Link
        to="/problems"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white"
      >
        <ArrowLeft size={17} /> Back to problems
      </Link>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${difficultyStyles[p.difficulty] || ""}`}
            >
              {p.difficulty}
            </span>
            <span className="text-sm text-slate-400">
              {p.tags?.join(" · ")}
            </span>
          </div>
          <h1 className="mb-3 mt-4 font-display text-2xl tracking-tight">
            {p.title}
          </h1>
          <p className="text-sm leading-7 text-slate-300">{p.description}</p>
          <h3 className="mb-2 mt-7 font-display text-base">Examples</h3>
          {p.examples?.map((ex, i) => (
            <div
              className="my-3 rounded-xl border border-slate-700/70 bg-[#0b111c] p-3.5"
              key={`${ex.input}-${i}`}
            >
              <b className="text-xs">Example {i + 1}</b>
              <pre className="mt-2.5 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-6 text-slate-300">
                Input: {ex.input}
                {"\n"}Output: {ex.output}
                {ex.explanation ? `\nExplanation: ${ex.explanation}` : ""}
              </pre>
            </div>
          ))}
          <h3 className="mb-2 mt-7 font-display text-base">Constraints</h3>
          <ul>
            {p.constraints?.map((c, i) => (
              <li className="my-2 text-sm text-slate-300" key={`${c}-${i}`}>
                {c}
              </li>
            ))}
          </ul>
        </section>
        <section className="overflow-hidden rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521]">
          <div className="flex min-h-15.5 flex-wrap items-center gap-2 border-b border-stroke bg-[#111824] p-2.5">
            <b className="flex w-full items-center gap-2 text-sm lg:w-auto lg:mr-1">
              <Terminal size={17} /> Code
            </b>
            <select
              className="min-w-0 flex-1 rounded-xl border border-stroke bg-[#0c111c] px-3 py-2 text-xs text-slate-100 lg:flex-none"
              value={lang}
              onChange={(e) => changeLang(e.target.value)}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="java">Java</option>
            </select>
            <span className="hidden flex-1 lg:block" />
            <button
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-stroke bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10"
              disabled={busy}
              onClick={() => execute(false)}
            >
              <Play size={16} /> Run
            </button>
            <button
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-emerald-800 bg-emerald-950/70 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900/70"
              disabled={busy}
              onClick={() => execute(true)}
            >
              <Send size={16} /> Submit
            </button>
          </div>
          <Editor
            height="410px"
            theme="vs-dark"
            language={lang}
            value={code}
            onChange={(v) => setCode(v || "")}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              automaticLayout: true,
              scrollBeyondLastLine: false,
            }}
          />
          {result && (
            <div className="border-t border-stroke bg-[#0b121e] px-4 py-3.5 text-sm">
              <b>{result.status}</b>
              <p className="mb-0 mt-2 leading-relaxed text-slate-400">
                {result.message ||
                  result.stdout ||
                  result.stderr ||
                  "Execution response received."}
              </p>
              {result.passed != null && (
                <p className="mt-2 text-xs text-slate-300">
                  Passed {result.passed} of {result.total} test cases
                </p>
              )}
              {result.testResults?.map((test) => (
                <div
                  className="mt-3 rounded-lg border border-slate-700/70 bg-[#111824] p-3 text-xs"
                  key={test.caseNumber}
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <b>Case {test.caseNumber}</b>
                    <span
                      className={
                        test.status === "Passed"
                          ? "text-emerald-300"
                          : "text-rose-300"
                      }
                    >
                      {test.status}
                    </span>
                  </div>
                  {test.hidden ? (
                    <p className="mb-0 mt-2 text-slate-400">Hidden test case</p>
                  ) : (
                    <pre className="mb-0 mt-2 overflow-x-auto whitespace-pre-wrap text-slate-300">
                      Input: {test.input ?? "Shown in the examples above"}
                      {"\n"}Expected: {test.expected}
                      {"\n"}Your output: {test.actual}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-stroke p-4">
            <b className="text-sm">Test cases</b>
            {p.examples?.map((ex, i) => (
              <div
                className="border-b border-slate-800 py-3 text-xs text-slate-200"
                key={`${ex.input}-${i}`}
              >
                Case {i + 1}{" "}
                <span className="mt-1 block text-[11px] text-slate-400">
                  Input: {ex.input} · Expected: {ex.output}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="mt-4 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-6">
        <h3 className="mb-3 mt-0 font-display text-base">Recent submissions</h3>
        {history.length ? (
          history.map((h) => (
            <div
              className="flex justify-between gap-3 border-b border-stroke py-3 text-sm"
              key={h._id}
            >
              <span>{h.status}</span>
              <small className="text-xs text-slate-500">
                {new Date(h.createdAt).toLocaleString()}
              </small>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400">
            Your submissions will appear here after you submit.
          </p>
        )}
      </section>
    </main>
  );
}
