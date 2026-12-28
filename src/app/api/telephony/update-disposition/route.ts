import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const APPS_SCRIPT_EXEC_URL = 'https://script.google.com/macros/s/AKfycbydty91hkWznt4kQiJA7_m2TKU5UbLEWpKLGrlSCAc7rIvAOcVYhzVI8BZwhr0pd3Rq/exec';
const RAW_APPS_SCRIPT_EXEC_URL = 'https://script.google.com/macros/s/AKfycbwkV3ZgXda-H1q0tNDKH6iUKmErjnlps1jHIDsEfpDIyNW6CjfjGBH7hTpjigC3wG3oMg/exec';
const FINAL_LOG_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/1mohRe5T9ADmM1YmW_b3OqInSL88YYeroW9aU0QkLLn8/gviz/tq?tqx=out:csv&sheet=Sheet1';

function parseCsvLine(line: string): string[] {
  const row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else {
      cell += c;
    }
  }
  row.push(cell.trim());
  return row;
}

async function findFinalLogRowsByDatePhone(phone: string, callDate: string): Promise<number[]> {
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (!cleanPhone || !callDate) return [];
  try {
    const res = await fetch(FINAL_LOG_SHEET_CSV_URL, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' },
    });
    if (!res.ok) return [];
    const text = await res.text();
    const lines = text.trim().split('\n').map((l) => l.replace(/\r/g, '')).filter(Boolean);
    if (lines.length <= 1) return [];

    const headers = parseCsvLine(lines[0]);
    const tsIdx = headers.findIndex((h) => h.toLowerCase().includes('timestamp'));
    const phIdx = headers.findIndex((h) => h.toLowerCase().includes('phone'));
    if (tsIdx === -1 || phIdx === -1) return [];

    const matchedRows: number[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const rowPhone = String(cols[phIdx] || '').replace(/\D/g, '').slice(-10);
      if (rowPhone !== cleanPhone) continue;

      const parsed = Date.parse(String(cols[tsIdx] || ''));
      if (!isNaN(parsed)) {
        const rowDate = new Date(parsed).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        if (rowDate === callDate) {
          matchedRows.push(i + 1); // 1-based Google Sheet row number
        }
      }
    }
    return matchedRows;
  } catch {
    return [];
  }
}

/**
 * POST /api/telephony/update-disposition
 * Updates the disposition / call tag date-wise in both Call Log and Final Log Google Sheets
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, sheetRow, disposition, callId, callDate } = body;

    if (!disposition) {
      return NextResponse.json({ error: 'disposition is required' }, { status: 400 });
    }

    let sheetSuccess = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      const rawPayload = JSON.stringify({
        action: 'UPDATE_DISPOSITION',
        phone: phone || '',
        row: sheetRow,
        callDate: callDate || '',
        disposition,
        callId: callId || '',
      });

      // Resolve exact row(s) in Final Log sheet for (phone, callDate) because row counts differ from Call Log
      const finalRows = await findFinalLogRowsByDatePhone(phone || '', callDate || '');
      const finalTargets = finalRows.length > 0 ? finalRows : [sheetRow];

      const requests: Promise<Response>[] = [
        fetch(RAW_APPS_SCRIPT_EXEC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'follow',
          signal: controller.signal,
          body: rawPayload,
        }),
        ...finalTargets.map((fRow) =>
          fetch(APPS_SCRIPT_EXEC_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            signal: controller.signal,
            body: JSON.stringify({
              action: 'UPDATE_DISPOSITION',
              phone: phone || '',
              row: fRow,
              callDate: callDate || '',
              disposition,
              callId: callId || '',
            }),
          })
        ),
      ];

      const results = await Promise.allSettled(requests);
      sheetSuccess = results.some((r) => r.status === 'fulfilled' && r.value.ok);
    } catch (sheetErr) {
      console.warn('[Apps Script update-disposition failed]', sheetErr);
    } finally {
      clearTimeout(timeoutId);
    }

    return NextResponse.json({
      success: true,
      sheetSuccess,
      phone,
      sheetRow,
      callDate: callDate || '',
      disposition,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[Update Disposition Error]', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
