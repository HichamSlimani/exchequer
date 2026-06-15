// Squarified treemap layout (Bruls, Huizing, van Wijk). Produces cells whose
// area is proportional to value, kept as close to square as possible.

export interface TreemapInput {
  id: string;
  value: number;
}

export interface TreemapCell {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function worst(row: number[], length: number, total: number, area: number): number {
  if (row.length === 0 || length === 0) return Infinity;
  const sum = row.reduce((a, b) => a + b, 0);
  const scaled = (sum / total) * area; // area covered by this row
  const side = scaled / length;
  if (side <= 0) return Infinity;
  let max = -Infinity;
  let min = Infinity;
  for (const v of row) {
    const cellArea = (v / total) * area;
    const w = cellArea / side;
    max = Math.max(max, side / w, w / side);
    min = Math.min(min, side / w, w / side);
  }
  return Math.max(max, min);
}

function layoutRow(row: number[], ids: string[], rect: Rect, total: number, area: number): {
  cells: TreemapCell[];
  rect: Rect;
} {
  const sum = row.reduce((a, b) => a + b, 0);
  const cells: TreemapCell[] = [];
  const horizontal = rect.w >= rect.h;
  const scaled = (sum / total) * area;

  if (horizontal) {
    const rowW = rect.h > 0 ? scaled / rect.h : 0;
    let y = rect.y;
    for (let i = 0; i < row.length; i++) {
      const cellArea = (row[i] / total) * area;
      const h = rowW > 0 ? cellArea / rowW : 0;
      cells.push({ id: ids[i], x: rect.x, y, w: rowW, h });
      y += h;
    }
    return { cells, rect: { x: rect.x + rowW, y: rect.y, w: rect.w - rowW, h: rect.h } };
  } else {
    const rowH = rect.w > 0 ? scaled / rect.w : 0;
    let x = rect.x;
    for (let i = 0; i < row.length; i++) {
      const cellArea = (row[i] / total) * area;
      const w = rowH > 0 ? cellArea / rowH : 0;
      cells.push({ id: ids[i], x, y: rect.y, w, h: rowH });
      x += w;
    }
    return { cells, rect: { x: rect.x, y: rect.y + rowH, w: rect.w, h: rect.h - rowH } };
  }
}

export function squarify(items: TreemapInput[], width: number, height: number): TreemapCell[] {
  const positive = items.filter((i) => i.value > 0);
  if (positive.length === 0 || width <= 0 || height <= 0) return [];

  // Sort descending for a stable, balanced layout.
  const sorted = [...positive].sort((a, b) => b.value - a.value);
  const total = sorted.reduce((a, b) => a + b.value, 0);
  const area = width * height;

  const out: TreemapCell[] = [];
  let rect: Rect = { x: 0, y: 0, w: width, h: height };

  let row: number[] = [];
  let rowIds: string[] = [];
  let i = 0;

  while (i < sorted.length) {
    const item = sorted[i];
    const side = Math.min(rect.w, rect.h);
    const withItem = [...row, item.value];
    const cur = worst(row, side, total, area);
    const next = worst(withItem, side, total, area);

    if (row.length === 0 || next <= cur) {
      row = withItem;
      rowIds = [...rowIds, item.id];
      i++;
    } else {
      const placed = layoutRow(row, rowIds, rect, total, area);
      out.push(...placed.cells);
      rect = placed.rect;
      row = [];
      rowIds = [];
    }
  }
  if (row.length > 0) {
    const placed = layoutRow(row, rowIds, rect, total, area);
    out.push(...placed.cells);
  }
  return out;
}
