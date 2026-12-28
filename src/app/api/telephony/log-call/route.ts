import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const RAW_APPS_SCRIPT_EXEC_URL =
  'https://script.google.com/macros/s/AKfycbwkV3ZgXda-H1q0tNDKH6iUKmErjnlps1jHIDsEfpDIyNW6CjfjGBH7hTpjigC3wG3oMg/exec';

/**
 * POST /api/telephony/log-call
 * Logs a call completed from the SmartCall Web App directly into the Google Sheet (call log).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, callerName, duration, callType, agentName, timestamp } = body;

    if (!phone) {
      return NextResponse.json({ error: 'phone is required' }, { status: 400 });
    }

    const cleanDigits = String(phone).replace(/\D/g, '');
    const formattedPhone =
      cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;

    const payload = JSON.stringify({
      action: 'END',
      phone: formattedPhone,
      callerName: callerName || 'Customer',
      name: callerName || 'Customer',
      duration: String(Math.max(0, Number(duration) || 0)),
      callType: callType || 'OUTGOING',
      call_type: callType || 'OUTGOING',
      agentName: agentName || 'Agent',
      timestamp: timestamp || new Date().toISOString(),
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    let sheetSuccess = false;
    try {
      const res = await fetch(RAW_APPS_SCRIPT_EXEC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        signal: controller.signal,
        body: payload,
      });
      sheetSuccess = res.ok;
    } catch (err) {
      console.warn('[log-call Apps Script post failed]', err);
    } finally {
      clearTimeout(timeoutId);
    }

    return NextResponse.json({
      success: true,
      sheetSuccess,
      phone: formattedPhone,
      duration: Number(duration) || 0,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
