import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import WorldChat from "../components/WorldChat";

export default function Discussions() {
  const { user } = useAuth(),
    [items, setItems] = useState([]),
    [title, setTitle] = useState(""),
    [body, setBody] = useState(""),
    [category, setCategory] = useState("General"),
    [error, setError] = useState("");
  const load = () =>
    axios
      .get("/discussions")
      .then((r) => setItems(r.data))
      .catch(() => { });
  useEffect(() => {
    load();
  }, []);
  const post = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await axios.post("/discussions", { title, body, category });
      setTitle("");
      setBody("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Sign in to post.");
    }
  };
  return (
    <main className="mx-auto my-8 mb-16 w-[91vw] max-w-280 md:my-12 md:mb-22">
      <div className="mb-6">
        <h1 className="mb-2 font-display text-4xl tracking-tight">Discuss</h1>
        <p className="text-[15px] leading-relaxed text-slate-400">
          Ask questions, share approaches, and learn from the community.
        </p>
      </div>
      <WorldChat user={user} />
      <form
        className="mb-5 grid gap-3 rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-6"
        onSubmit={post}
      >
        <h3 className="mb-1 font-display text-lg">Create Discussion</h3>
        <input
          className="rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
          required
          placeholder="Post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="w-full rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none sm:w-fit sm:min-w-45"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {["General", "Contest", "Interview", "DSA", "Help"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <textarea
          className="min-h-31.25 resize-y rounded-xl border border-stroke bg-[#0c111c] px-3.5 py-3 text-sm placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
          required
          placeholder="Write details"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        <button
          className="inline-flex min-h-11 min-w-27.5 items-center justify-center justify-self-end rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white"
          type="submit"
        >
          Post
        </button>
        {!user && (
          <small className="text-xs text-slate-400">
            Sign in required to create a post.
          </small>
        )}
      </form>
      <section className="rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0f1521] p-5 md:p-6">
        <h3 className="mb-4 font-display text-base font-bold tracking-wide">
          ALL TITLES
        </h3>
        {items.map((d, i) => (
          <Link
            to={`/discuss/${d._id}`}
            key={d._id}
            className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-stroke bg-[#141c2a] p-3.5 transition hover:border-slate-600 hover:bg-[#182232] md:p-4"
          >
            <div>
              <b className="block text-sm">
                {i + 1}. {d.title}
              </b>
              <small className="mt-2 block text-[11px] text-slate-400">
                {d.category} | {d.likes?.length || 0} likes |{" "}
                {d.comments?.length || 0} comments
              </small>
            </div>
            <span className="text-sm font-bold text-cyan">Open</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
