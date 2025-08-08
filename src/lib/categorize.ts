// Simple heuristic categorization based on keywords
export function suggestCategoryNameFromTitle(title: string): string | undefined {
  const t = title.toLowerCase();
  const rules: Array<[string[], string]> = [
    [["uber", "ola", "bus", "train", "flight", "ticket"], "Transport"],
    [["rent", "lease"], "Rent"],
    [["movie", "netflix", "amazon prime", "ott"], "Entertainment"],
    [["grocery", "supermarket", "food", "restaurant", "zomato", "swiggy"], "Food"],
    [["electricity", "water", "gas", "bill", "recharge"], "Utilities"],
    [["med", "pharmacy", "doctor", "hospital"], "Healthcare"],
    [["salary", "payroll", "stipend"], "Salary"],
    [["bonus"], "Bonus"],
  ];

  for (const [keywords, category] of rules) {
    if (keywords.some((k) => t.includes(k))) return category;
  }
  return undefined;
}


