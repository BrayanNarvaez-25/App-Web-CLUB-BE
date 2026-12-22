import { readZipEntries } from './zipStore';

function decodeXml(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function letterToColIndex(ref: string): number {
  const letters = ref.replace(/\d+/g, '');
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

export async function parseXlsxBytes(input: ArrayBuffer | Uint8Array): Promise<string[][]> {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const files = await readZipEntries(bytes);
  const sharedStringsXml = files.get('xl/sharedStrings.xml') ?? '';
  const sharedStrings: string[] = [];
  for (const match of sharedStringsXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    const texts = Array.from(match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)).map((m) =>
      decodeXml(m[1])
    );
    sharedStrings.push(texts.join(''));
  }

  const sheetXml = files.get('xl/worksheets/sheet1.xml');
  if (!sheetXml) throw new Error('No se encontró la hoja principal en el archivo XLSX.');

  const rows: string[][] = [];
  for (const rowMatch of sheetXml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowCells: string[] = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\s+([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cellMatch[1];
      const body = cellMatch[2];
      const refMatch = attrs.match(/r="([A-Z]+\d+)"/);
      const typeMatch = attrs.match(/t="([^"]+)"/);
      const colIdx = refMatch ? letterToColIndex(refMatch[1]) : rowCells.length;
      while (rowCells.length < colIdx) rowCells.push('');

      let value = '';
      if (typeMatch?.[1] === 's') {
        const idxMatch = body.match(/<v>(\d+)<\/v>/);
        value = idxMatch ? sharedStrings[Number(idxMatch[1])] ?? '' : '';
      } else if (typeMatch?.[1] === 'inlineStr') {
        const tMatch = body.match(/<t[^>]*>([\s\S]*?)<\/t>/);
        value = tMatch ? decodeXml(tMatch[1]) : '';
      } else {
        const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
        value = vMatch ? decodeXml(vMatch[1]) : '';
      }
      rowCells[colIdx] = value.trim();
    }
    if (rowCells.some((c) => c.length > 0)) rows.push(rowCells);
  }
  return rows;
}
