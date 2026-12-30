import { drawBarChart } from "../../bar-chart.ts";

for (const chart of document.querySelectorAll<HTMLElement>(".ink-bar-chart")) drawBarChart(chart);
