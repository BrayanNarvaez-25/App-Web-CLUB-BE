import { parseCsvText } from './csv';
import { parseXlsxBytes } from './xlsxReader';

export { parseCsvText } from './csv';
export { parseXlsxBytes } from './xlsxReader';
export { buildXlsxBytes, exportToXlsx, type CellValue } from './xlsxWriter';

export async function parseTableFile(file: File): Promise<string[][]> {
  if (file.name.toLowerCase().endsWith('.xlsx')) {
    return parseXlsxBytes(await file.arrayBuffer());
  }
  return parseCsvText(await file.text());
}
