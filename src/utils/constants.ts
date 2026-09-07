import type { ActivityCategory, CategoryInfo, Assignee } from '../types';

export const CATEGORIES: Record<ActivityCategory, CategoryInfo> = {
  home: {
    id: 'home',
    label: 'Casa & Manutenzione',
    iconName: 'Home',
    color: '#f59e0b',
    bgLight: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50',
    darkBg: 'dark:bg-amber-900/30'
  },
  shopping: {
    id: 'shopping',
    label: 'Spesa & Acquisti',
    iconName: 'ShoppingCart',
    color: '#10b981',
    bgLight: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50',
    darkBg: 'dark:bg-emerald-900/30'
  },
  leisure: {
    id: 'leisure',
    label: 'Tempo Libero & Cene',
    iconName: 'Sparkles',
    color: '#ec4899',
    bgLight: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/40 dark:text-pink-300 dark:border-pink-800/50',
    darkBg: 'dark:bg-pink-900/30'
  },
  work: {
    id: 'work',
    label: 'Lavoro & Studio',
    iconName: 'Briefcase',
    color: '#3b82f6',
    bgLight: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/50',
    darkBg: 'dark:bg-blue-900/30'
  },
  health: {
    id: 'health',
    label: 'Salute & Sport',
    iconName: 'HeartPulse',
    color: '#14b8a6',
    bgLight: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/50',
    darkBg: 'dark:bg-teal-900/30'
  },
  travel: {
    id: 'travel',
    label: 'Viaggi & Weekend',
    iconName: 'Plane',
    color: '#06b6d4',
    bgLight: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800/50',
    darkBg: 'dark:bg-cyan-900/30'
  },
  finance: {
    id: 'finance',
    label: 'Bollette & Finanze',
    iconName: 'Wallet',
    color: '#84cc16',
    bgLight: 'bg-lime-50 text-lime-700 border-lime-200 dark:bg-lime-950/40 dark:text-lime-300 dark:border-lime-800/50',
    darkBg: 'dark:bg-lime-900/30'
  },
  family: {
    id: 'family',
    label: 'Famiglia & Amici',
    iconName: 'Users',
    color: '#a855f7',
    bgLight: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/50',
    darkBg: 'dark:bg-purple-900/30'
  },
  other: {
    id: 'other',
    label: 'Altro',
    iconName: 'Tag',
    color: '#64748b',
    bgLight: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800',
    darkBg: 'dark:bg-slate-800/40'
  },
};

export const ASSIGNEE_CONFIG: Record<Assignee, {
  label: string;
  name: string;
  subtitle: string;
  avatarInitial: string;
  badgeBg: string;
  borderClass: string;
  accentColor: string;
  cardHeaderBg: string;
  softBg: string;
  darkSoftBg: string;
}> = {
  mattia: {
    label: 'Mattia',
    name: 'Mattia',
    subtitle: 'Impegni Personali',
    avatarInitial: 'M',
    badgeBg: 'bg-mattia-500 text-white',
    borderClass: 'border-mattia-200 dark:border-mattia-900/60',
    accentColor: '#3b82f6',
    cardHeaderBg: 'from-blue-500 to-indigo-600',
    softBg: 'bg-blue-50/70 border-blue-200/80',
    darkSoftBg: 'dark:bg-blue-950/30 dark:border-blue-800/40',
  },
  alessia: {
    label: 'Alessia',
    name: 'Alessia',
    subtitle: 'Impegni Personali',
    avatarInitial: 'A',
    badgeBg: 'bg-alessia-500 text-white',
    borderClass: 'border-alessia-200 dark:border-alessia-900/60',
    accentColor: '#f43f5e',
    cardHeaderBg: 'from-rose-500 to-pink-600',
    softBg: 'bg-rose-50/70 border-rose-200/80',
    darkSoftBg: 'dark:bg-rose-950/30 dark:border-rose-800/40',
  },
  both: {
    label: 'Insieme (Comune)',
    name: 'Noi Due',
    subtitle: 'Impegni Condivisi',
    avatarInitial: 'M+A',
    badgeBg: 'bg-couple-500 text-white',
    borderClass: 'border-couple-200 dark:border-couple-900/60',
    accentColor: '#8b5cf6',
    cardHeaderBg: 'from-purple-600 to-indigo-600',
    softBg: 'bg-purple-50/70 border-purple-200/80',
    darkSoftBg: 'dark:bg-purple-950/30 dark:border-purple-800/40',
  }
};
