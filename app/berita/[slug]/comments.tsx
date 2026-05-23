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
        body: JSON.stringify({ name: trimmedName, message: trimmedMessage })
      });
      if (!res.ok) {
        setSubmitting(false);
        return;
      }
      const created = (await res.json()) as Comment;
      setComments((prev) => [...prev, created]);
      setName("");
      setMessage("");
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="comments-section">
      <h2>Komentar</h2>
      <form className="comment-form" onSubmit={handleSubmit}>
        <div className="comment-row">
          <label>
            Nama
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              placeholder="Nama Anda"
              required
            />
          </label>
        </div>
        <div className="comment-row">
          <label>
            Komentar
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Tulis tanggapan atau opini Anda..."
              required
            />
          </label>
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? "Mengirim..." : "Kirim Komentar"}
        </button>
      </form>

      <div className="comment-list">
        {comments.length === 0 ? (
          <p className="comment-empty">Belum ada komentar. Jadilah yang pertama.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="comment-item">
              <div className="comment-author">{c.authorName}</div>
              <div className="comment-meta">
                {new Date(c.createdAt).toLocaleString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </div>
              <p className="comment-body">{c.body}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

