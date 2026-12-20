import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

// Turns the report page into a PDF on the phone, then opens the phone's own
// share sheet (email, text, save to Files, print...). The app itself never
// sends anything: the user chooses where it goes.

/** US Letter size in points (8.5 × 11 inches). */
const PAGE = { width: 612, height: 792 };

export type ShareResult = 'shared' | 'unavailable';

export async function shareReportPdf(html: string): Promise<ShareResult> {
  const { uri } = await Print.printToFileAsync({ html, ...PAGE });
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: 'Share your VitalTrend report',
  });
  return 'shared';
}

/** Opens the phone's print screen directly (handy on Android, where the share sheet may not offer Print). */
export async function printReport(html: string): Promise<void> {
  await Print.printAsync({ html, ...PAGE });
}
