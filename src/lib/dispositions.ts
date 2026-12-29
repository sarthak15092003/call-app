export const DEFAULT_DISPOSITIONS = [
  'Interested',
  'Follow-up Required',
  'Callback Requested',
  'Converted',
  'Not Interested',
  'Wrong Number',
  'Do Not Contact',
  'Undecided',
] as const;

export interface CustomDispositionItem {
  label: string;
  colorKey: string;
}

export interface DispositionColorPreset {
  key: string;
  label: string;
  badge: string;
  dot: string;
  hex: string;
}

export const CUSTOM_DISPOSITION_COLORS: DispositionColorPreset[] = [
  {
    key: 'orange',
    label: 'Orange',
    badge:
      'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800',
    dot: 'bg-orange-500',
    hex: '#f97316',
  },
  {
    key: 'teal',
    label: 'Teal',
    badge:
      'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-800',
    dot: 'bg-teal-500',
    hex: '#14b8a6',
  },
  {
    key: 'violet',
    label: 'Violet',
    badge:
      'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-800',
    dot: 'bg-violet-500',
    hex: '#8b5cf6',
  },
  {
    key: 'fuchsia',
    label: 'Fuchsia',
    badge:
      'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-900/40 dark:text-fuchsia-300 dark:border-fuchsia-800',
    dot: 'bg-fuchsia-500',
    hex: '#d946ef',
  },
  {
    key: 'cyan',
    label: 'Cyan',
    badge:
      'bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300 dark:border-cyan-800',
    dot: 'bg-cyan-500',
    hex: '#06b6d4',
  },
  {
    key: 'lime',
    label: 'Lime',
    badge:
      'bg-lime-100 text-lime-700 border-lime-200 dark:bg-lime-900/40 dark:text-lime-300 dark:border-lime-800',
    dot: 'bg-lime-500',
    hex: '#84cc16',
  },
  {
    key: 'pink',
    label: 'Pink',
    badge:
      'bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-900/40 dark:text-pink-300 dark:border-pink-800',
    dot: 'bg-pink-500',
    hex: '#ec4899',
  },
  {
    key: 'blue',
    label: 'Blue',
    badge:
      'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800',
    dot: 'bg-blue-500',
    hex: '#3b82f6',
  },
];

export const DISPOSITION_BADGE_CLASSES: Record<string, string> = {
  Interested:
    'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800',
  Converted:
    'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-800',
  'Follow-up Required':
    'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-800',
  'Callback Requested':
    'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-800',
  'Wrong Number':
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800',
  'Not Interested':
    'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800',
  'Do Not Contact':
    'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
  Undecided:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  'Hot Lead': CUSTOM_DISPOSITION_COLORS[0].badge,
  'Price Negotiation': CUSTOM_DISPOSITION_COLORS[1].badge,
  'Meeting Scheduled': CUSTOM_DISPOSITION_COLORS[2].badge,
};

export const DISPOSITION_DOT_CLASSES: Record<string, string> = {
  Interested: 'bg-emerald-500',
  Converted: 'bg-purple-500',
  'Follow-up Required': 'bg-indigo-500',
  'Callback Requested': 'bg-sky-500',
  'Wrong Number': 'bg-amber-500',
  'Not Interested': 'bg-rose-500',
  'Do Not Contact': 'bg-red-600',
  Undecided: 'bg-slate-400',
  'Hot Lead': CUSTOM_DISPOSITION_COLORS[0].dot,
  'Price Negotiation': CUSTOM_DISPOSITION_COLORS[1].dot,
  'Meeting Scheduled': CUSTOM_DISPOSITION_COLORS[2].dot,
};

export const DISPOSITION_HEX_COLORS: Record<string, string> = {
  Interested: '#10b981',
  'Follow-up Required': '#6366f1',
  'Callback Requested': '#0284c7',
  Converted: '#a855f7',
  'Not Interested': '#f43f5e',
  'Wrong Number': '#f59e0b',
  'Do Not Contact': '#ef4444',
  Undecided: '#94a3b8',
  'Hot Lead': CUSTOM_DISPOSITION_COLORS[0].hex,
  'Price Negotiation': CUSTOM_DISPOSITION_COLORS[1].hex,
  'Meeting Scheduled': CUSTOM_DISPOSITION_COLORS[2].hex,
};

const CUSTOM_DISPOSITIONS_KEY = 'smartcall_custom_dispositions';
const REPORTS_OPTIONS_KEY = 'smartcall_disposition_options';

export function isDefaultDisposition(label: string): boolean {
  return (DEFAULT_DISPOSITIONS as readonly string[]).includes(label);
}

function hashLabelToPreset(label: string): DispositionColorPreset {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  }
  return CUSTOM_DISPOSITION_COLORS[hash % CUSTOM_DISPOSITION_COLORS.length];
}

export function getCustomDispositions(): CustomDispositionItem[] {
  if (typeof window === 'undefined') return [];
  const byLabel = new Map<string, CustomDispositionItem>();

  try {
    const raw = localStorage.getItem(CUSTOM_DISPOSITIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          const label = String(item?.label || '').trim();
          if (label && !isDefaultDisposition(label)) {
            byLabel.set(label, {
              label,
              colorKey: String(item?.colorKey || hashLabelToPreset(label).key),
            });
          }
        }
      }
    }
  } catch {
    // ignore corrupted storage
  }

  // Also merge any custom options previously added in Reports page
  try {
    const rawReports = localStorage.getItem(REPORTS_OPTIONS_KEY);
    if (rawReports) {
      const parsed = JSON.parse(rawReports);
      if (Array.isArray(parsed)) {
        for (const opt of parsed) {
          const label = String(opt || '').trim();
          if (label && !isDefaultDisposition(label) && !byLabel.has(label)) {
            byLabel.set(label, {
              label,
              colorKey: hashLabelToPreset(label).key,
            });
          }
        }
      }
    }
  } catch {
    // ignore corrupted storage
  }

  return Array.from(byLabel.values());
}

export function getAllDispositions(extraLabels: string[] = []): string[] {
  const seen = new Set<string>(DEFAULT_DISPOSITIONS);
  for (const item of getCustomDispositions()) {
    if (item.label) seen.add(item.label);
  }
  for (const raw of extraLabels) {
    const label = String(raw || '').trim();
    if (label) seen.add(label);
  }
  return Array.from(seen);
}

export function addCustomDisposition(label: string, colorKey?: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '';

  const existingDefault = (DEFAULT_DISPOSITIONS as readonly string[]).find(
    (d) => d.toLowerCase() === trimmed.toLowerCase()
  );
  if (existingDefault) return existingDefault;

  if (typeof window !== 'undefined') {
    const current = getCustomDispositions();
    const existingCustom = current.find((c) => c.label.toLowerCase() === trimmed.toLowerCase());
    const chosenColor = colorKey || existingCustom?.colorKey || hashLabelToPreset(trimmed).key;

    const next = existingCustom
      ? current.map((c) =>
          c.label.toLowerCase() === trimmed.toLowerCase() ? { ...c, colorKey: chosenColor } : c
        )
      : [...current, { label: trimmed, colorKey: chosenColor }];

    localStorage.setItem(CUSTOM_DISPOSITIONS_KEY, JSON.stringify(next));

    // Keep Reports dropdown options in sync
    const reportList = Array.from(
      new Set([
        ...DEFAULT_DISPOSITIONS.filter((d) => d !== 'Undecided'),
        ...next.map((n) => n.label),
      ])
    );
    localStorage.setItem(REPORTS_OPTIONS_KEY, JSON.stringify(reportList));
    window.dispatchEvent(new Event('smartcall_dispositions_updated'));
  }

  return trimmed;
}

export function removeCustomDisposition(label: string): void {
  if (typeof window === 'undefined' || isDefaultDisposition(label)) return;
  const next = getCustomDispositions().filter(
    (c) => c.label.toLowerCase() !== label.trim().toLowerCase()
  );
  localStorage.setItem(CUSTOM_DISPOSITIONS_KEY, JSON.stringify(next));

  const reportList = Array.from(
    new Set([
      ...DEFAULT_DISPOSITIONS.filter((d) => d !== 'Undecided'),
      ...next.map((n) => n.label),
    ])
  );
  localStorage.setItem(REPORTS_OPTIONS_KEY, JSON.stringify(reportList));
  window.dispatchEvent(new Event('smartcall_dispositions_updated'));
}

function getPresetForStatus(status: string): DispositionColorPreset {
  const custom = getCustomDispositions().find(
    (c) => c.label.toLowerCase() === status.toLowerCase()
  );
  if (custom) {
    const found = CUSTOM_DISPOSITION_COLORS.find((p) => p.key === custom.colorKey);
    if (found) return found;
  }
  return hashLabelToPreset(status);
}

export function getDispositionBadgeClass(status?: string): string {
  if (!status) {
    return DISPOSITION_BADGE_CLASSES.Undecided;
  }
  if (DISPOSITION_BADGE_CLASSES[status]) {
    return DISPOSITION_BADGE_CLASSES[status];
  }
  return getPresetForStatus(status).badge;
}

export function getDispositionDotClass(status?: string): string {
  if (!status) return DISPOSITION_DOT_CLASSES.Undecided;
  if (DISPOSITION_DOT_CLASSES[status]) {
    return DISPOSITION_DOT_CLASSES[status];
  }
  return getPresetForStatus(status).dot;
}

export function getDispositionHexColor(status?: string): string {
  if (!status) return DISPOSITION_HEX_COLORS.Undecided;
  if (DISPOSITION_HEX_COLORS[status]) {
    return DISPOSITION_HEX_COLORS[status];
  }
  return getPresetForStatus(status).hex;
}
