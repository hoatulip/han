// Interface strings. Owned by the shell lane. Each lane owns one file in ./strings and registers it here.
import { signal } from '@preact/signals';
import type { L10n, Locale } from '@/contract/types';
import { shell } from './strings/shell';
import { puzzle } from './strings/puzzle';
import { learn } from './strings/learn';

export const locale = signal<Locale>('en');
const all: Record<string, Record<string, L10n>> = { shell, puzzle, learn };

/** t('learn.check') or t('puzzle.movesLeft', { n: 3 }). A missing key shows itself, so the browser checks catch it. */
export function t(key: string, vars: Record<string, string | number> = {}): string {
  const dot = key.indexOf('.');
  const entry = all[key.slice(0, dot)]?.[key.slice(dot + 1)];
  if (!entry) return `[${key}]`;
  return entry[locale.value].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}
/** Picks the learner's language from a content field. */
export const tl = (x: L10n): string => x[locale.value];
export const allStrings = all;
