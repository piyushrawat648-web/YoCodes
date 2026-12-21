import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import { MessageCircle, Radio, Send, Users, WifiOff } from "lucide-react";
import axios from "axios";

const SOCKET_URL = new URL(
  axios.defaults.baseURL,
  window.location.origin,
).origin;
const MAX_MESSAGE_LENGTH = 500;

function mergeMessages(current, incoming) {
  const messages = new Map(current.map((message) => [message.id, message]));
  incoming.forEach((message) => messages.set(message.id, message));
  return [...messages.values()]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-100);
}

export default function WorldChat({ user }) {
  const userId = user?._id || user?.id;
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [connection, setConnection] = useState("connecting");
  const [online, setOnline] = useState(0);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!userId) {
      setConnection("disconnected");
      return undefined;
    }

    let active = true;
    setConnection("connecting");
    const socket = io(SOCKET_URL, {
      auth: { token: localStorage.getItem("cb_token") },
      reconnectionAttempts: 5,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnection("connected");
      setError("");
    });
    socket.on("disconnect", () => setConnection("disconnected"));
    socket.on("connect_error", (connectionError) => {
      setConnection("disconnected");
      setError(connectionError.message || "Could not connect to World Chat.");
    });
    socket.on("chat:presence", ({ online: onlineCount }) => {
      setOnline(onlineCount);
    });
    socket.on("chat:message", (message) => {
      setMessages((current) => mergeMessages(current, [message]));
    });
    socket.on("chat:error", (chatError) => {
      setError(chatError.message || "Message could not be sent.");
    });

    axios
      .get("/chat/messages")
      .then((response) => {
        if (active) {
          setMessages((current) => mergeMessages(current, response.data));
        }
      })
      .catch((historyError) => {
        if (active) {
          setError(
            historyError.response?.data?.message ||
              "Could not load recent chat messages.",
          );
        }
      });

    return () => {
      active = false;
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (event) => {
    event.preventDefault();
    const text = draft.trim();
    const socket = socketRef.current;
    if (!text || !socket?.connected || sending) return;

    setSending(true);
    setError("");
    socket
      .timeout(5000)
      .emit("chat:send", { text }, (timeoutError, response) => {
        setSending(false);
        if (timeoutError) {
          setError("Message send timed out. Please try again.");
        } else if (response?.ok) {
          setDraft("");
        } else {
          setError(response?.message || "Message could not be sent.");
        }
      });
  };

  return (
    <section className="mb-5 overflow-hidden rounded-2xl border border-stroke bg-linear-to-br from-surface to-[#0d131e] shadow-xl shadow-black/15">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stroke px-4 py-4 md:px-5">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl border border-cyan/20 bg-cyan/10 text-cyan">
            <MessageCircle size={19} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">World Chat</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              One room for the YoCodes community
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold ${
              !user
                ? "border-slate-700 bg-slate-800/50 text-slate-300"
                : connection === "connected"
                  ? "border-emerald-800 bg-emerald-950/50 text-emerald-300"
                  : connection === "connecting"
                    ? "border-amber-800 bg-amber-950/40 text-amber-200"
                    : "border-rose-900 bg-rose-950/40 text-rose-300"
            }`}
          >
            {!user ? (
              <Users size={13} />
            ) : connection === "connected" ? (
              <Radio size={13} />
            ) : (
              <WifiOff size={13} />
            )}
            {!user
              ? "Sign in required"
              : connection === "connected"
                ? "Live"
                : connection === "connecting"
                  ? "Connecting"
                  : "Offline"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stroke bg-white/3 px-2.5 py-1.5 text-[11px] text-slate-300">
            <Users size={13} />
            {online} online
          </span>
        </div>
      </header>

      <div
        className="h-[min(55vh,440px)] min-h-70 overflow-y-auto px-4 py-4 md:px-5"
        aria-live="polite"
        aria-label="World Chat messages"
      >
        {!user ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageCircle className="mb-3 size-8 text-slate-500" />
            <p className="mb-3 text-sm text-slate-300">
              Sign in to join the live conversation.
            </p>
            <Link
              to="/signin"
              className="rounded-xl border border-slate-100 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white"
            >
              Sign in
            </Link>
          </div>
        ) : messages.length ? (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwnMessage = message.userId === userId;
              return (
                <article
                  className={`flex items-end gap-2.5 ${
                    isOwnMessage ? "flex-row-reverse" : ""
                  }`}
                  key={message.id}
                >
                  <div
                    className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      isOwnMessage
                        ? "bg-amber-800/60 text-amber-100"
                        : "bg-slate-700 text-slate-100"
                    }`}
                  >
                    {message.username?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
                      isOwnMessage
                        ? "rounded-br-sm bg-amber-400/15 text-amber-50"
                        : "rounded-bl-sm bg-white/6 text-slate-100"
                    }`}
                  >
                    <div className="mb-1 flex items-baseline gap-2">
                      <span className="text-xs font-bold">
                        {isOwnMessage ? "You" : message.username}
                      </span>
                      <time className="text-[10px] text-slate-500">
                        {new Date(message.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                    <p className="m-0 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
                      {message.text}
                    </p>
                  </div>
                </article>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageCircle className="mb-3 size-8 text-slate-600" />
            <p className="text-sm text-slate-400">
              No messages yet. Start the conversation.
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-stroke px-4 py-3 md:px-5">
        {error && <p className="mb-2 text-xs text-danger">{error}</p>}
        {user ? (
          <form className="flex items-end gap-2" onSubmit={sendMessage}>
            <textarea
              className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-stroke bg-[#0b111c] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(event);
                }
              }}
              placeholder={
                connection === "connected"
                  ? "Write a message..."
                  : "Waiting for chat connection..."
              }
              value={draft}
              disabled={connection !== "connected" || sending}
              aria-label="Chat message"
            />
            <button
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent bg-accent text-slate-950 transition hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-50"
              type="submit"
              disabled={connection !== "connected" || sending || !draft.trim()}
              aria-label="Send message"
              title="Send message"
            >
              <Send size={17} />
            </button>
          </form>
        ) : (
          <p className="m-0 text-center text-xs text-slate-500">
            Log in to send messages in World Chat.
          </p>
        )}
        {user && (
          <div className="mt-2 flex justify-between text-[10px] text-slate-500">
            <span>Enter to send · Shift + Enter for a new line</span>
            <span>
              {draft.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
