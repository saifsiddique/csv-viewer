export type Delimiter = ',' | '\t';

/**
 * Resolve delimiter from file path / language id, with optional sniff between comma and tab.
 */
export function detectDelimiter(
  text: string,
  options?: { fileName?: string; languageId?: string }
): Delimiter {
  const name = (options?.fileName ?? '').toLowerCase();
  const languageId = (options?.languageId ?? '').toLowerCase();

  if (name.endsWith('.tsv') || languageId === 'tsv' || languageId === 'tab-separated-values') {
    return '\t';
  }
  if (name.endsWith('.csv') || languageId === 'csv') {
    return ',';
  }

  return sniffDelimiter(text);
}

function sniffDelimiter(text: string): Delimiter {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  let commas = 0;
  let tabs = 0;
  let inQuotes = false;

  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"') {
      if (inQuotes && firstLine[i + 1] === '"') {
        i++;
        continue;
      }
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) {
      continue;
    }
    if (ch === ',') {
      commas++;
    } else if (ch === '\t') {
      tabs++;
    }
  }

  return tabs > commas ? '\t' : ',';
}

/**
 * Parse CSV/TSV text into rows (rows may differ in length).
 * Supports RFC4180-style quoted fields, including escaped quotes ("") and newlines in quotes.
 */
export function parseDelimited(text: string, delimiter: Delimiter): string[][] {
  if (text.length === 0) {
    return [];
  }

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = '';
  };

  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (ch === delimiter) {
      pushField();
      continue;
    }

    if (ch === '\n') {
      pushRow();
      continue;
    }

    if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i++;
      }
      pushRow();
      continue;
    }

    field += ch;
  }

  const endedWithLineBreak = /[\r\n]$/.test(text);
  if (!endedWithLineBreak) {
    pushRow();
  }

  return rows;
}

export function parseCsvOrTsv(
  text: string,
  options?: { fileName?: string; languageId?: string; delimiter?: Delimiter }
): { rows: string[][]; delimiter: Delimiter } {
  const delimiter = options?.delimiter ?? detectDelimiter(text, options);
  return { rows: parseDelimited(text, delimiter), delimiter };
}
