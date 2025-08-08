"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BudgetSchema } from "@/lib/validators";
import { z } from "zod";
import { toast } from "sonner";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; type: "EXPENSE" | "INCOME" };

export default function BudgetsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<z.infer<typeof BudgetSchema>>({ resolver: zodResolver(BudgetSchema), defaultValues: { alertThresholdPercent: 100 } });

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((d) => setCategories(d.categories ?? []));
  }, []);

  const onSubmit = async (values: z.infer<typeof BudgetSchema>) => {
    const res = await fetch("/api/budgets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, amount: Number(values.amount) }) });
    if (!res.ok) return toast.error("Failed to create budget");
    toast.success("Budget saved");
    reset();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Budgets</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm mb-1">Amount</label>
          <input type="number" step="0.01" className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("amount", { valueAsNumber: true })} />
          {errors.amount && <p className="text-sm text-red-600 mt-1">{errors.amount.message as string}</p>}
        </div>
        <div>
          <label className="block text-sm mb-1">Period</label>
          <select className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("period")}>
            {(["WEEKLY", "MONTHLY", "YEARLY"] as const).map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Start Date</label>
          <input type="date" className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("startDate")} />
          {errors.startDate && <p className="text-sm text-red-600 mt-1">{errors.startDate.message as string}</p>}
        </div>
        <div>
          <label className="block text-sm mb-1">Category (optional)</label>
          <select className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("categoryId")}> 
            <option value="">All</option>
            {categories.filter((c) => c.type === "EXPENSE").map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Alert %</label>
          <input type="number" className="w-full rounded-md border px-3 py-2 bg-transparent" {...register("alertThresholdPercent", { valueAsNumber: true })} />
          {errors.alertThresholdPercent && <p className="text-sm text-red-600 mt-1">{errors.alertThresholdPercent.message as string}</p>}
        </div>
        <div className="md:col-span-3">
          <button className="rounded-md border px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">Save Budget</button>
        </div>
      </form>
    </div>
  );
}


