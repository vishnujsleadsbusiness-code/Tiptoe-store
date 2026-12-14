import { cn } from "@/lib/utils";

export const sizeCharts = {
  men: {
    label: "Men",
    rows: [
      { uk: "6", us: "7", eu: "40", cm: "25.0" },
      { uk: "7", us: "8", eu: "41", cm: "25.8" },
      { uk: "8", us: "9", eu: "42", cm: "26.7" },
      { uk: "9", us: "10", eu: "43", cm: "27.5" },
      { uk: "10", us: "11", eu: "44.5", cm: "28.3" },
      { uk: "11", us: "12", eu: "45.5", cm: "29.2" },
      { uk: "12", us: "13", eu: "47", cm: "30.0" },
    ],
  },
  women: {
    label: "Women",
    rows: [
      { uk: "3", us: "5", eu: "36", cm: "22.5" },
      { uk: "4", us: "6", eu: "37", cm: "23.3" },
      { uk: "5", us: "7", eu: "38", cm: "24.1" },
      { uk: "6", us: "8", eu: "39", cm: "25.0" },
      { uk: "7", us: "9", eu: "40.5", cm: "25.8" },
      { uk: "8", us: "10", eu: "42", cm: "26.7" },
    ],
  },
  kids: {
    label: "Kids",
    rows: [
      { uk: "10C", us: "10.5C", eu: "28", cm: "17.1" },
      { uk: "11C", us: "11.5C", eu: "29", cm: "17.9" },
      { uk: "12C", us: "12.5C", eu: "30.5", cm: "18.7" },
      { uk: "13C", us: "13.5C", eu: "31.5", cm: "19.6" },
      { uk: "1Y", us: "1.5Y", eu: "33", cm: "20.4" },
      { uk: "2Y", us: "2.5Y", eu: "34", cm: "21.2" },
    ],
  },
} as const;

export type SizeChartKey = keyof typeof sizeCharts;

export function SizeGuideTable({ chart, className }: { chart: SizeChartKey; className?: string }) {
  const data = sizeCharts[chart];
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line", className)}>
      <table className="w-full text-sm">
        <caption className="sr-only">{data.label} size chart</caption>
        <thead className="bg-card text-left text-xs uppercase tracking-wider text-subtle">
          <tr>
            <th className="px-4 py-3 font-semibold">UK</th>
            <th className="px-4 py-3 font-semibold">US</th>
            <th className="px-4 py-3 font-semibold">EU</th>
            <th className="px-4 py-3 font-semibold">Foot length (cm)</th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((r) => (
            <tr key={r.uk} className="border-t border-line odd:bg-surface/50">
              <td className="px-4 py-3 font-semibold text-lime">{r.uk}</td>
              <td className="px-4 py-3 text-muted">{r.us}</td>
              <td className="px-4 py-3 text-muted">{r.eu}</td>
              <td className="px-4 py-3 text-muted">{r.cm}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const measuringSteps = [
  "Place a sheet of paper on the floor against a wall.",
  "Stand on it with your heel touching the wall, wearing the socks you'd normally wear.",
  "Mark the tip of your longest toe and measure from the wall to the mark in centimetres.",
  "Measure both feet and use the longer measurement to find your size in the chart.",
  "Between sizes? Size up for running and basketball shoes, size down for leather formal shoes.",
];
