'use client';

import React, { useState, useEffect } from 'react';
import { crmStore } from '@/lib/store';
import { IntegrationSettings, AuditLog } from '@/types';
import {
  Settings,
  Phone,
  PhoneCall,
  Radio,
  Key,
  Shield,
  Clock,
  Mail,
  Save,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  History,
  Sparkles,
} from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<IntegrationSettings>(crmStore.getSettings());
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [copiedSyncUrl, setCopiedSyncUrl] = useState(false);

  useEffect(() => {
    setSettings(crmStore.getSettings());
    setAuditLogs(crmStore.getAuditLogs());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    crmStore.saveSettings({
      ...settings,
      telephony_provider: 'mobile_sim',
      is_demo_mode: false,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const mobileSyncUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/telephony/mobile-sync` : '/api/telephony/mobile-sync';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              System Settings & Telecom Integrations
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Android Mobile APK SIM tracking, reporting schedule, and privacy controls
          </p>
        </div>

        {isSaved && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Settings Saved Successfully</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Telephony Gateway Mode Card (APK Only) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Telephony Mode — Android Mobile Tracker (APK)
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Android APK Active
            </span>
          </div>

          <div className="p-4 rounded-xl border border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-1 ring-indigo-500/40 text-left">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-xs text-slate-900 dark:text-white">
                Android Mobile Tracker (APK)
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Track real outbound SIM calls and exact talk duration directly from your Android phone via the SmartCall Agent APK and Google Sheet call log sync.
            </p>
          </div>

          {/* Android Mobile APK Tracker Card */}
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-indigo-200 dark:border-indigo-900/50 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 text-indigo-500" />
                  Android Companion App (SmartCall Agent APK)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Real GSM/VoLTE calls made from your mobile phone are tracked with exact talk duration via Android CallLog.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Real SIM Call Tracking
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-200">How Real Mobile Tracking Works:</span>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400 text-[11px]">
                  <li>Install the <b>SmartCall Agent APK</b> on your Android phone.</li>
                  <li>Grant <b>READ_CALL_LOG</b> and <b>READ_PHONE_STATE</b> permissions.</li>
                  <li>Enter your CRM URL (e.g. <code>https://call-app-aouj.vercel.app</code>).</li>
                  <li>When you tap Call, your phone dials the customer over your normal SIM.</li>
                  <li>When you hang up, the app queries the native Android CallLog, gets the exact duration, and syncs it to Google Sheets &amp; the CRM automatically.</li>
                </ol>
              </div>

              <div className="space-y-2 p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-200">Mobile Sync Ingestion Endpoint:</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={mobileSyncUrl}
                    className="w-full font-mono text-[11px] px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(mobileSyncUrl);
                      setCopiedSyncUrl(true);
                      setTimeout(() => setCopiedSyncUrl(false), 2000);
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Copy Mobile Sync URL"
                  >
                    <Copy className="w-4 h-4 text-slate-500" />
                  </button>
                </div>
                {copiedSyncUrl && <span className="text-[10px] text-emerald-500 font-bold">Copied!</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Automated Evening Reporting Schedule */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Clock className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Automated Evening Report Schedule
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Dispatch Time (India Standard Time) *
              </label>
              <input
                type="time"
                value={settings.daily_report_time}
                onChange={(e) => setSettings({ ...settings, daily_report_time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">Default 18:00 (6:00 PM IST)</p>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Executive Email Recipients (Comma-separated)
              </label>
              <input
                type="text"
                value={settings.daily_report_emails.join(', ')}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    daily_report_emails: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                placeholder="sales-ops@company.com, director@company.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Compliance, AI & Privacy Controls */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Shield className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Compliance, AI Analysis & Data Retention
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <div>
                <span className="font-semibold text-slate-900 dark:text-white block">Call Audio Recording</span>
                <span className="text-[11px] text-slate-500">Record customer conversations through telephony gateway with consent</span>
              </div>
              <input
                type="checkbox"
                checked={settings.recording_enabled}
                onChange={(e) => setSettings({ ...settings, recording_enabled: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <div>
                <span className="font-semibold text-slate-900 dark:text-white block">Speech Transcription</span>
                <span className="text-[11px] text-slate-500">Transcribe recorded audio into text transcripts</span>
              </div>
              <input
                type="checkbox"
                checked={settings.transcription_enabled}
                onChange={(e) => setSettings({ ...settings, transcription_enabled: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <div>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  AI Call Intelligence & Interest Suggestion
                </span>
                <span className="text-[11px] text-slate-500">
                  Generate conversation summaries, objection tags and confidence scores for agent review
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.ai_analysis_enabled}
                onChange={(e) => setSettings({ ...settings, ai_analysis_enabled: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </label>
          </div>
        </div>

        {/* Vercel Cloud Deployment Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center border border-slate-700">
                <svg className="w-4 h-4 fill-white" viewBox="0 0 1155 1000">
                  <path d="M577.346 0L1154.69 1000H0L577.346 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">
                  Deploy to Vercel in 1 Click
                </h3>
                <p className="text-[11px] text-slate-400">
                  Host your CRM backend & frontend online so your mobile APK can sync calls anywhere in real-time
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              Vercel Ready
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1.5">
              <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">1</span>
                Push to GitHub
              </div>
              <p className="text-[11px] text-slate-300">
                Commit repository to your GitHub account:
              </p>
              <pre className="p-2 bg-black/60 rounded text-[10px] font-mono text-emerald-400 overflow-x-auto">
                git remote add origin &lt;repo-url&gt;{'\n'}git push -u origin main
              </pre>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1.5">
              <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">2</span>
                Deploy with Vercel CLI
              </div>
              <p className="text-[11px] text-slate-300">
                Or deploy instantly from terminal in 1 command:
              </p>
              <pre className="p-2 bg-black/60 rounded text-[10px] font-mono text-emerald-400 overflow-x-auto">
                npx vercel --prod
              </pre>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1.5">
              <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">3</span>
                Connect Mobile APK
              </div>
              <p className="text-[11px] text-slate-300">
                Open SmartCall Agent APK on Android, enter your live Vercel domain:
              </p>
              <pre className="p-2 bg-black/60 rounded text-[10px] font-mono text-amber-300 overflow-x-auto">
                https://your-crm.vercel.app
              </pre>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save All Configurations</span>
          </button>
        </div>
      </form>

      {/* Security & Audit Logs Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              System Security & Operational Audit Log
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">{auditLogs.length} Entries Recorded</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="px-3 py-2.5 rounded-l-lg">Timestamp</th>
                <th className="px-3 py-2.5">User</th>
                <th className="px-3 py-2.5">Action</th>
                <th className="px-3 py-2.5">Details</th>
                <th className="px-3 py-2.5 text-right rounded-r-lg">Origin IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.slice(0, 8).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-mono text-slate-400 text-[11px]">
                    {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">
                    {log.user_name}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 max-w-md truncate" title={log.details}>
                    {log.details}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-400 text-right text-[11px]">
                    {log.ip_address}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

