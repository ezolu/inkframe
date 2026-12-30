// The caption and rows are the source of both the plot and its spoken readings.
export function drawBarChart(root: HTMLElement) {
  const table = root.querySelector("table");
  if (!table) return;
  const rows = () => table.tBodies[0]?.rows;
  const drawing = document.createElement("div");
  drawing.className = "ink-bar-chart-drawing";
  const reading = document.createElement("bdi");
  reading.setAttribute("aria-hidden", "true");
  const plot = document.createElement("div");
  plot.className = "ink-bar-chart-plot";
  plot.tabIndex = 0;
  plot.role = "slider";
  plot.ariaValueMin = "0";
  const scale = document.createElement("div");
  scale.className = "ink-bar-chart-scale";
  scale.setAttribute("aria-hidden", "true");
  const ends = document.createElement("div");
  ends.className = "ink-bar-chart-ends";
  ends.setAttribute("aria-hidden", "true");
  drawing.append(reading, scale, plot, ends);
  let index = 0;
  const rtl = () => getComputedStyle(plot).direction === "rtl";
  function inspect(next: number) {
    plot.children[index]?.removeAttribute("data-current");
    index = Math.max(0, Math.min(next, plot.childElementCount - 1));
    plot.children[index]?.setAttribute("data-current", "");
    const cells = rows()?.[index]?.cells;
    if (!cells) return;
    reading.textContent = cells[0]!.textContent.trim() + " · " + cells[1]!.textContent.trim();
    plot.ariaValueNow = String(index);
    plot.ariaValueText = reading.textContent;
  }
  function draw() {
    const intervals = rows();
    if (!intervals?.length) {
      drawing.remove();
      return;
    }
    if (!drawing.parentElement) root.prepend(drawing);
    const values = Array.from(intervals, (row) => Number(row.cells[1]!.dataset.value));
    const peak = Math.max(...values);
    const number = new Intl.NumberFormat(
      root.closest("[lang]")?.getAttribute("lang") || undefined,
      { maximumSignificantDigits: 5 },
    );
    scale.replaceChildren(
      ...(peak ? [4, 3, 2, 1, 0] : [0]).map((tick) => {
        const text = document.createElement("span");
        text.textContent = number.format(peak * (tick / 4));
        return text;
      }),
    );
    ends.replaceChildren(
      ...(values.length === 1 ? [0] : [0, values.length - 1]).map((position) => {
        const label = document.createElement("bdi");
        label.textContent = intervals[position]!.cells[0]!.textContent.trim();
        return label;
      }),
    );
    plot.ariaLabel = table!.caption!.textContent.trim();
    plot.ariaValueMax = String(values.length - 1);
    plot.replaceChildren(
      ...values.map((value, position) => {
        const column = document.createElement("span");
        column.setAttribute("aria-hidden", "true");
        column.toggleAttribute("data-zero", value === 0);
        const bar = document.createElement("i");
        bar.style.height = (value / (peak || 1)) * 100 + "%";
        column.append(bar);
        column.onpointerenter = (event) => {
          if (event.pointerType === "mouse") inspect(position);
        };
        column.onclick = () => inspect(position);
        return column;
      }),
    );
    inspect(values.indexOf(peak));
  }
  plot.onkeydown = (event) => {
    const keys: Record<string, number> = {
      Home: 0,
      End: plot.childElementCount - 1,
      ArrowUp: index + 1,
      ArrowDown: index - 1,
      ArrowLeft: index + (rtl() ? 1 : -1),
      ArrowRight: index + (rtl() ? -1 : 1),
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    inspect(next);
  };
  const toggleTable = (event: MouseEvent) => {
    const toggle = (event.target as Element).closest("button");
    if (toggle) toggle.ariaExpanded = String(toggle.ariaExpanded !== "true");
  };
  root.addEventListener("click", toggleTable);
  draw();
  const changes = new MutationObserver(draw);
  changes.observe(table, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: ["data-value"],
  });
  return () => {
    root.removeEventListener("click", toggleTable);
    changes.disconnect();
    drawing.remove();
  };
}
