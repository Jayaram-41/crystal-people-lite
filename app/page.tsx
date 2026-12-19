"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { readSession, saveSession } from "@/lib/session";
import { findUser } from "@/lib/users";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const session = readSession();
    if (session?.role === "manager") router.replace("/manager");
    if (session?.role === "employee") router.replace("/employee");
  }, [router]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const user = findUser(username, password);
    if (!user) {
      setError("Username or password is incorrect.");
      return;
    }

    saveSession({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      title: user.title,
    });
    router.replace(user.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <main className="page-container flex flex-1 flex-col justify-center">
      <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl bg-ink p-8 text-white shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
            Crystal Group
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Crystal People Lite</h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-white">
            Monthly check-ins for a 20-person team. Managers score Output Quality,
            Attendance, and Teamwork. Employees see their history and feedback in
            one timeline.
          </p>
          <div className="mt-8 space-y-2 text-sm text-white">
            <p>Manager: manager / crystal</p>
            <p>Employee example: rahul / crystal</p>
          </div>
        </section>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-border bg-card p-8 shadow-card"
        >
          <h2 className="text-xl font-semibold text-ink">Sign in</h2>
          <p className="mt-2 text-sm text-muted">
            Hardcoded accounts for this prototype.
          </p>
          <label className="mt-6 block text-sm font-medium text-text">
            Username
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-card px-3 py-2 text-text"
              autoComplete="username"
            />
          </label>
          <label className="mt-4 block text-sm font-medium text-text">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-card px-3 py-2 text-text"
              autoComplete="current-password"
            />
          </label>
          {error ? (
            <p className="mt-3 text-sm text-accent">{error}</p>
          ) : null}
          <button
            type="submit"
            className="mt-6 w-full rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white"
          >
            Continue
          </button>
        </form>
      </div>
    </main>
  );
}
