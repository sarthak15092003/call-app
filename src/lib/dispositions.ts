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
  'Hot Lead':
    'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800',
  'Price Negotiation':
    'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-800',
  'Meeting Scheduled':
    'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-800',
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
  'Hot Lead': 'bg-orange-500',
  'Price Negotiation': 'bg-teal-500',
  'Meeting Scheduled': 'bg-violet-500',
};

export function getDispositionBadgeClass(status?: string): string {
  if (!status) {
    return DISPOSITION_BADGE_CLASSES.Undecided;
  }
  return (
    DISPOSITION_BADGE_CLASSES[status] ||
    'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-900/40 dark:text-fuchsia-300 dark:border-fuchsia-800'
  );
}

export function getDispositionDotClass(status?: string): string {
  if (!status) return DISPOSITION_DOT_CLASSES.Undecided;
  return DISPOSITION_DOT_CLASSES[status] || 'bg-fuchsia-500';
}
