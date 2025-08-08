import { z } from "zod";

export const ExpenseSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  amount: z.number().positive(),
  categoryId: z.string().optional().nullable(),
  date: z.string(),
  paymentMethod: z.enum(["CASH", "CARD", "UPI", "BANK_TRANSFER", "WALLET", "OTHER"]),
  receiptUrl: z.string().url().optional().nullable(),
});

export const IncomeSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  amount: z.number().positive(),
  categoryId: z.string().optional().nullable(),
  date: z.string(),
  isRecurring: z.boolean(),
  recurrenceInterval: z.enum(["NONE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
});

export const BudgetSchema = z.object({
  amount: z.number().positive(),
  period: z.enum(["WEEKLY", "MONTHLY", "YEARLY"]),
  startDate: z.string(),
  categoryId: z.string().optional().nullable(),
  alertThresholdPercent: z.number().int().min(1).max(100),
});

export const ProfileSchema = z.object({
  name: z.string().min(2),
  image: z.string().url().optional().nullable(),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export type ExpenseInput = z.infer<typeof ExpenseSchema>;
export type IncomeInput = z.infer<typeof IncomeSchema>;
export type BudgetInput = z.infer<typeof BudgetSchema>;


