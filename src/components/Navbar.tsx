"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { useSession } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <nav className="sticky top-0 z-40 bg-white/80 dark:bg-neutral-900/80 backdrop-blur border-b border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold">ExpensePro</Link>
          <div className="hidden sm:flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-300">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/expenses">Expenses</Link>
            <Link href="/incomes">Incomes</Link>
            <Link href="/budgets">Budgets</Link>
            <Link href="/settings">Settings</Link>
            {session?.user?.role === "ADMIN" && <Link href="/admin">Admin</Link>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="text-sm rounded-md border px-2 py-1 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>
          )}
          {session ? (
            <button
              onClick={() => signOut()}
              className="text-sm rounded-md border px-2 py-1 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => signIn()}
              className="text-sm rounded-md border px-2 py-1 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}


