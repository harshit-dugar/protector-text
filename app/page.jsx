"use client"
import { useState } from "react";
import HomeScreen from "./components/HomeScreen"
import AuthScreen from "./components/AuthScreen"
import EditorScreen from "./components/EditorScreen"

export default function Home() {
  const [route, setRoute] = useState("home");      // 'home' | 'auth' | 'editor'
  const [slug, setSlug] = useState("");
  const [exists, setExists] = useState(false);
  const [password, setPassword] = useState("");
  const [plaintext, setPlaintext] = useState("");
  const [isNew, setIsNew] = useState(false);

  function handleNavigate(targetSlug, noteExists) {
    if (!targetSlug.trim()) return;
    setSlug(targetSlug);
    setExists(noteExists);
    setRoute("auth");
  }

  function handleAuthenticated({ password, plaintext, isNew }) {
    setPassword(password);
    setPlaintext(plaintext);
    setIsNew(isNew);
    setRoute("editor");
  }

  function handleLogout() {
    setRoute("home");
    setSlug("");
    setPassword("");
    setPlaintext("");
    setIsNew(false);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-emerald-500/30">
      {route === "home" && <HomeScreen onNavigate={handleNavigate} />}
      {route === "auth" && (
        <AuthScreen
          slug={slug}
          exists={exists}
          onAuthenticated={handleAuthenticated}
          onBack={() => setRoute("home")}
        />
      )}
      {route === "editor" && (
        <EditorScreen
          slug={slug}
          password={password}
          initialPlaintext={plaintext}
          isNew={!exists || isNew}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}