"use client"
import { useState } from "react";
import { Lock } from 'lucide-react';

// --- Screen 1: Home (UNCHANGED UI) ---
export default function HomeScreen({ onNavigate }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState("");

  async function handleGo() {
    const slugRaw = input.trim();
    if (!slugRaw) return;
    const cleanSlug = slugRaw.toLowerCase().replace(/[^a-z0-9-]/g, "");
    setLoading(true);
    setInfo("");
    try {
      const res = await fetch(`/api/note?slug=${encodeURIComponent(cleanSlug)}`);
      const j = await res.json();
      onNavigate(cleanSlug, j.exists); // pass exists flag to parent
    } catch (e) {
      console.error(e);
      setInfo("Error checking slug");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div>
          <div className="mx-auto bg-emerald-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 border border-emerald-500/20">
            <Lock className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Text Protector</h1>
          <p className="text-slate-400 mt-2">The safest place for your text. Only you hold the key.</p>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 backdrop-blur-sm">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">/</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGo()}
                placeholder="your-secret-page"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-6 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-white transition-all"
              />
            </div>
            <button onClick={handleGo}
            disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium ">Go</button>
          </div>
          {info && <p className="mt-2 text-sm text-slate-400">{info}</p>}
        </div>
      </div>
    </div>
  );
}



