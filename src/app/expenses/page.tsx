import ExpenseForm from "@/components/forms/ExpenseForm";
import SearchBar from "@/components/SearchBar";

export default function ExpensesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Expenses</h1>
      <SearchBar />
      <ExpenseForm />
    </div>
  );
}


