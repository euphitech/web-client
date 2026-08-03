"use client";

import { useEffect, useState } from "react";

type Comment = {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
};

type Props = {
  slug: string;
};

export default function Comments({ slug }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/comments/${slug}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as Comment[];
        if (!cancelled) setComments(data);
      } catch {
        // ignore
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/comments/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, message: trimmedMessage }),
      });
      if (!res.ok) {
        setSubmitting(false);
        return;
      }
      const created = (await res.json()) as Comment;
      setComments((prev) => [...prev, created]);
      setName("");
      setMessage("");
      setIsFocused(false);
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="comments-section">
      <div className="comment-input-area">
        <div className="comment-avatar-wrapper">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="comment-avatar-svg"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M18 19a6 6 0 0 0-12 0" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>

        <form className="comment-form-new" onSubmit={handleSubmit}>
          <div className="comment-box-wrapper">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onFocus={() => setIsFocused(true)}
              maxLength={1000}
              placeholder={
                comments.length === 0
                  ? "Be the First to Comment"
                  : "Tulis tanggapan atau opini Anda..."
              }
              className="comment-textarea-new"
              required
            />
          </div>

          {isFocused && (
            <div className="comment-expanded-fields">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={120}
                placeholder="Nama Anda"
                className="comment-name-input-new"
                required
              />
              <div className="comment-form-actions">
                <button
                  type="button"
                  className="comment-cancel-btn"
                  onClick={() => {
                    setIsFocused(false);
                    setName("");
                    setMessage("");
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="comment-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? "Mengirim..." : "Kirim"}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="comment-list">
        {comments &&
          comments.map((c) => (
            <div key={c.id} className="comment-item">
              <div className="comment-author">{c.authorName}</div>
              <div className="comment-meta">
                {new Date(c.createdAt).toLocaleString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <p className="comment-body">{c.body}</p>
            </div>
          ))}
      </div>
    </section>
  );
}
