export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">ExpensePro</h1>
      <p className="text-neutral-600 dark:text-neutral-300">Manage expenses, incomes, budgets, and analytics with a clean, responsive UI.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="/dashboard" className="rounded-lg border p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900">Dashboard</a>
        <a href="/expenses" className="rounded-lg border p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900">Expenses</a>
        <a href="/incomes" className="rounded-lg border p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900">Incomes</a>
      </div>
    </div>
  );
}
