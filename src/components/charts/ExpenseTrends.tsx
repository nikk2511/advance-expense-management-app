"use client";
import "./ChartRegistry";
import { Line } from "react-chartjs-2";

type Props = {
  labels: string[];
  dataPoints: number[];
};

export default function ExpenseTrends({ labels, dataPoints }: Props) {
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: "Expenses",
            data: dataPoints,
            borderColor: "#ef4444",
            backgroundColor: "rgba(239, 68, 68, 0.2)",
            tension: 0.3,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: true } },
        scales: { x: { display: true }, y: { display: true } },
      }}
    />
  );
}


