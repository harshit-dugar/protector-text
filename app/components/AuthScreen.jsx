"use client"
import { useState } from "react";
import { decryptText } from "../../lib/clientCrypt.js";
// import { AlertCircle, Eye, EyeOff, Globe, Loader2 } from 'lucide-react';

// --- Screen 2: Auth (UPDATED with API Logic) ---
export default function AuthScreen({ slug,exists, onAuthenticated, onBack }) {
  const [status, setStatus] = useState("");
  const [password, setPassword] = useState('');

  async function handleContinue() {
    if (!password) {
      setStatus("Password required");
      return;
    }

    // New note: nothing to verify; go straight to editor with empty text
    if (!exists) {
      onAuthenticated({
        password,
        plaintext: "",
        crypto: null,
        isNew: true
      });
      return;
    }

    // Existing note: verify password via backend, then decrypt
    try {
      setStatus("Checking password...");
      const res = await fetch("/api/note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password })
      });

      const j = await res.json();
      if (!res.ok) {
        setStatus(j.error || "Login failed");
        return;
      }

      setStatus("Decrypting...");
      try {
        const plaintext = await decryptText(
          { content: j.content, iv: j.iv, salt: j.salt },
          password
        );
        setStatus("Success");
        onAuthenticated({
          password,
          plaintext,
          crypto: { content: j.content, iv: j.iv, salt: j.salt },
          isNew: false
        });
      } catch (e) {
        console.error(e);
        setStatus("Wrong password or corrupted data");
      }
    } catch (e) {
      console.error(e);
      setStatus("Server error");
    }
  }
return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h2 className="text-xl font-semibold text-white mb-2">
          {exists ? "Unlock note" : "Create new note"}
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          /{slug} {exists ? "exists. Enter password to open." : "is new. Set a password for it."}
        </p>
        <input
          type="password"
          className="w-full p-3 rounded bg-slate-900 border border-slate-700 text-white"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          onKeyDown={(e) => e.key === "Enter" && handleContinue()}
        />
        <div className="flex gap-2 mt-3 items-center">
          <button
            onClick={handleContinue}
            className="bg-emerald-600 px-4 py-2 rounded text-white"
          >
            Continue
          </button>
          <button
            onClick={onBack}
            className="px-4 py-2 rounded border border-slate-600 text-slate-200"
          >
            Back
          </button>
          <span className="ml-auto text-xs text-slate-400">{status}</span>
        </div>
      </div>
    </div>
  );
}