"use client"
import { useState } from "react";
import { encryptText } from "../../lib/clientCrypt.js";

export default function EditorScreen({
  slug,
  password,
  initialPlaintext,
  isNew,
  onLogout
}) {
  const [text, setText] = useState(initialPlaintext || "");
  const [status, setStatus] = useState("");
  const [dirty, setDirty] = useState(false);

  async function handleSave() {
    if (!password) {
      setStatus("Password missing");
      return;
    }
    setStatus("Encrypting...");
    try {
      const encObj = await encryptText(text, password);
      setStatus("Saving...");
      const res = await fetch("/api/note", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          password,
          content: encObj.content,
          iv: encObj.iv,
          salt: encObj.salt
        })
      });
      const j = await res.json();
      if (!res.ok) {
        setStatus(j.error || "Save failed");
        return;
      }
      setStatus(isNew ? "Created" : "Updated");
      setDirty(false);
    } catch (e) {
      console.error(e);
      setStatus("Error");
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this note permanently?")) return;
    setStatus("Deleting...");
    try {
      const res = await fetch("/api/note", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password })
      });
      const j = await res.json();
      if (!res.ok) {
        setStatus(j.error || "Delete failed");
        return;
      }
      setStatus("Deleted");
      onLogout(); // back to home
    } catch (e) {
      console.error(e);
      setStatus("Error");
    }
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm text-slate-400">Editing</div>
            <div className="text-lg text-white font-semibold">/{slug}</div>
          </div>
          <div className="flex gap-2 items-center">
            <button
              onClick={onLogout}
              className="px-3 py-2 rounded border border-slate-600 text-slate-200"
            >
              Back to home
            </button>
            <span className="text-xs text-slate-400">{status}</span>
          </div>
        </div>

        <textarea
          className="w-full min-h-[300px] bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setDirty(true);
          }}
          placeholder="Write your secret here..."
        />

        <div className="flex gap-2 mt-3">
          <button
            onClick={handleSave}
            className="bg-emerald-600 px-4 py-2 rounded text-white"
          >
            Save
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-600 px-4 py-2 rounded text-white"
          >
            Delete
          </button>
          {dirty && (
            <span className="ml-auto text-xs text-amber-400">
              Unsaved changes
            </span>
          )}
        </div>
      </div>
    </div>
  );
}