import type { ShareResult } from './share';

// WEB VERSION: opens the report in a new browser tab. From there the user can
// print it or "Save as PDF" with the browser's print screen.

interface BrowserWindow {
  open(url: string, target: string): BrowserWindow | null;
  document: { write(html: string): void; close(): void };
  focus(): void;
  print(): void;
}

function openReport(html: string): BrowserWindow | null {
  const w = (globalThis as unknown as { window: BrowserWindow }).window.open('', '_blank');
  if (!w) return null;
  w.document.write(html);
  w.document.close();
  return w;
}

export async function shareReportPdf(html: string): Promise<ShareResult> {
  return openReport(html) ? 'shared' : 'unavailable';
}

export async function printReport(html: string): Promise<void> {
  const w = openReport(html);
  if (w) {
    w.focus();
    w.print();
  }
}
