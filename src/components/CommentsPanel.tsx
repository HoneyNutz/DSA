"use client";

import { useState } from "react";

export default function CommentsPanel() {
  const [text, setText] = useState("");
  const [items, setItems] = useState<{ id: string; text: string; at: string }[]>([]);

  function add() {
    if (!text.trim()) return;
    setItems((prev) => [{ id: crypto.randomUUID(), text: text.trim(), at: new Date().toLocaleString() }, ...prev]);
    setText("");
  }

  return (
    <section className="card">
      <h2 className="text-lg font-semibold">Comments</h2>
      <div className="mt-3">
        <textarea
          className="w-full text-sm"
          placeholder="Add a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
        />
        <div className="mt-2 flex justify-end">
          <button className="btn-primary disabled:opacity-60" onClick={add} disabled={!text.trim()}>
            Add comment
          </button>
        </div>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {items.length === 0 && (
          <li className="text-secondary">No comments yet.</li>
        )}
        {items.map((c) => (
          <li key={c.id} className="border-t pt-2 first:border-t-0 first:pt-0 border-secondary">
            <div className="text-primary">{c.text}</div>
            <div className="text-xs text-tertiary">{c.at}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
