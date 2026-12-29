import { useLayoutEffect, useRef, type ReactElement } from "react";
import { drawBarChart } from "../../generated/bar-chart.ts";
import { Button } from "../button/index.tsx";

export interface BarChartProps {
  /** Names the plot and captions the table. */
  label: string;
  empty: string;
  compact?: boolean;
  tableToggle?: { show: string; hide: string };
  /** Supply one nonnegative series in reading order. Include units in formatted. */
  readings: readonly { label: string; value: number; formatted: string }[];
}

/** Inspect a series with the arrow keys or by pointing anywhere in a column. */
export function BarChart({
  label,
  readings,
  tableToggle,
  empty,
  compact,
}: BarChartProps): ReactElement {
  const root = useRef<HTMLDivElement>(null);
  const hasReadings = readings.length > 0;
  useLayoutEffect(() => {
    if (hasReadings) return drawBarChart(root.current!);
  }, [hasReadings]);
  if (!hasReadings)
    return (
      <div className="ink-bar-chart">
        <p>{empty}</p>
      </div>
    );
  return (
    <div ref={root} className="ink-bar-chart" data-compact={compact ? "" : undefined}>
      {tableToggle && (
        <Button variant="quiet" aria-expanded={false}>
          <span>{tableToggle.show}</span>
          <span>{tableToggle.hide}</span>
        </Button>
      )}
      <div className="ink-bar-chart-data">
        <table className="ink-table">
          <caption>{label}</caption>
          <tbody>
            {readings.map(({ label, value, formatted }, i) => (
              <tr key={i}>
                <th scope="row">{label}</th>
                <td data-value={value}>{formatted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
