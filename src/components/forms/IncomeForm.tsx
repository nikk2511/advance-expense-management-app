"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IncomeSchema } from "@/lib/validators";
import { toast } from "sonner";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; type: "EXPENSE" | "INCOME" };

export default function IncomeForm() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  type IncomeDefaults = { date: string; isRecurring: boolean; recurrenceInterval: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" };
  const { register, handleSubmit, formState: { errors }, reset } = useForm<z.infer<typeof IncomeSchema>>({
    resolver: zodResolver(IncomeSchema),
    defaultValues: { date: new Date().toISOString().slice(0, 10), isRecurring: false, recurrenceInterval: "NONE" } satisfies IncomeDefaults,
  });

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((d) => setCategories(d.categories ?? []));
  }, []);

  const onSubmit = async (values: z.infer<typeof IncomeSchema>) => {
    setLoading(true);
    const res = await fetch("/api/incomes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, amount: Number(values.amount) }) });
    setLoading(false);
    if (!res.ok) return toast.error("Failed to add income");
    toast.success("Income added");
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-1">
        <label className="block text-sm mb-1">Title</label>
        <input className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("title")} />
        {errors.title && <p className="text-sm text-red-600 mt-1">{errors.title.message as string}</p>}
      </div>
      <div className="md:col-span-1">
        <label className="block text-sm mb-1">Amount</label>
        <input type="number" step="0.01" className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("amount", { valueAsNumber: true })} />
        {errors.amount && <p className="text-sm text-red-600 mt-1">{errors.amount.message as string}</p>}
      </div>
      <div className="md:col-span-1">
        <label className="block text-sm mb-1">Date</label>
        <input type="date" className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("date")} />
        {errors.date && <p className="text-sm text-red-600 mt-1">{errors.date.message as string}</p>}
      </div>
      <div className="md:col-span-1">
        <label className="block text-sm mb-1">Category</label>
        <select className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("categoryId")}> 
          <option value="">Select</option>
          {categories.filter((c) => c.type === "INCOME").map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="md:col-span-1">
        <label className="block text-sm mb-1">Recurring</label>
        <div className="flex items-center gap-2">
          <input type="checkbox" {...register("isRecurring")} />
          <select className="rounded-md border px-3 py-2 bg-transparent" {...register("recurrenceInterval")}> 
            {(["NONE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"] as const).map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="md:col-span-3">
        <label className="block text-sm mb-1">Description</label>
        <textarea className="w-full rounded-md border px-3 py-2 bg-transparent" rows={2} {...register("description")} />
      </div>
      <div className="md:col-span-3">
        <button disabled={loading} className="rounded-md border px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">
          {loading ? "Saving..." : "Add Income"}
        </button>
      </div>
    </form>
  );
}


