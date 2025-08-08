"use client";
import "./ChartRegistry";
import { Pie } from "react-chartjs-2";

type Slice = { label: string; value: number; color?: string };

export default function CategoryPie({ slices }: { slices: Slice[] }) {
  return (
    <Pie
      data={{
        labels: slices.map((s) => s.label),
        datasets: [
          {
            data: slices.map((s) => s.value),
            backgroundColor: slices.map((s) => s.color ?? "#3b82f6"),
          },
        ],
      }}
      options={{ plugins: { legend: { position: "bottom" } } }}
    />
  );
}


