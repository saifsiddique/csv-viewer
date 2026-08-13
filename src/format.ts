export interface FormatOptions {
  /** Max display width per cell; longer values are truncated with … */
  maxCellWidth?: number;
}

/**
 * Render a grid as a classic ASCII box-drawing table.
 * First row is treated as the header (separator under it).
 */
export function formatAsciiTable(rows: string[][], options?: FormatOptions): string {
  if (rows.length === 0) {
    return '+--+\n|  |\n+--+';
  }

  const maxCellWidth = options?.maxCellWidth ?? Number.POSITIVE_INFINITY;
  const colCount = Math.max(0, ...rows.map((r) => r.length));
  if (colCount === 0) {
    return '+--+\n|  |\n+--+';
  }

  const normalized = rows.map((row) => {
    const cells: string[] = [];
    for (let c = 0; c < colCount; c++) {
      cells.push(truncateCell(row[c] ?? '', maxCellWidth));
    }
    return cells;
  });

  const widths = Array.from({ length: colCount }, (_, c) =>
    Math.max(1, ...normalized.map((row) => displayWidth(row[c])))
  );

  const border = '+' + widths.map((w) => '-'.repeat(w + 2)).join('+') + '+';
  const lines: string[] = [border];

  for (let r = 0; r < normalized.length; r++) {
    lines.push(formatRow(normalized[r], widths));
    if (r === 0) {
      lines.push(border);
    }
  }

  lines.push(border);
  return lines.join('\n');
}

function formatRow(cells: string[], widths: number[]): string {
  const parts = cells.map((cell, i) => ' ' + padEnd(cell, widths[i]) + ' ');
  return '|' + parts.join('|') + '|';
}

function truncateCell(value: string, maxWidth: number): string {
  // Normalize newlines inside cells to spaces for single-line table cells
  const flat = value.replace(/\r?\n/g, ' ');
  if (!Number.isFinite(maxWidth) || maxWidth <= 0) {
    return flat;
  }
  if (displayWidth(flat) <= maxWidth) {
    return flat;
  }
  if (maxWidth === 1) {
    return '…';
  }
  let out = '';
  let width = 0;
  for (const ch of flat) {
    const w = displayWidth(ch);
    if (width + w > maxWidth - 1) {
      break;
    }
    out += ch;
    width += w;
  }
  return out + '…';
}

function padEnd(value: string, width: number): string {
  const pad = width - displayWidth(value);
  return pad > 0 ? value + ' '.repeat(pad) : value;
}

/** Approximate terminal display width (treats code points as width 1). */
function displayWidth(value: string): number {
  return [...value].length;
}
