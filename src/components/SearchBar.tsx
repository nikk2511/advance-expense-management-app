"use client";
import { useState } from "react";

type SearchResult = { type: "expense" | "income"; id: string; title: string; amount: number; date: string };

export default function SearchBar() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const onSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const data = (await res.json()) as { results: SearchResult[] };
    setResults(Array.isArray(data.results) ? data.results : []);
    setLoading(false);
  };

  return (
    <div className="space-y-2">
      <form onSubmit={onSearch} className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 rounded-md border px-3 py-2 bg-transparent" placeholder="Search expenses/incomes..." />
        <button className="rounded-md border px-3 py-2">{loading ? "Searching..." : "Search"}</button>
      </form>
      {results.length > 0 && (
        <div className="rounded-md border divide-y">
          {results.map((r) => (
            <div key={`${r.type}-${r.id}`} className="p-2 text-sm flex items-center justify-between">
              <div>
                <span className="uppercase text-xs text-neutral-500 mr-2">{r.type}</span>
                <span className="font-medium">{r.title}</span>
              </div>
              <div className="text-neutral-600 dark:text-neutral-300">₹{Number(r.amount).toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


