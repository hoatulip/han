// Applies saved preferences to the page and the audio engine.
import { effect, signal } from '@preact/signals';
import type { Locale } from '@/contract/types';
import { audioSettings } from '@/audio';
import { locale, t } from '@/i18n';
import { save } from './store';

const query = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const deviceCalm = signal(query?.matches ?? false);
query?.addEventListener?.('change', (e) => { deviceCalm.value = e.matches; });

export const calm = () => {
  const m = save.value.settings.motion;
  return m === 'less' || (m === 'device' && deviceCalm.value);
};

export const guessLocale = (list: readonly string[]): Locale => (list.find((x) => /^(en|vi)\b/i.test(x))?.toLowerCase().startsWith('vi') ? 'vi' : 'en');

export function startPrefs(forced: Locale | null): void {
  locale.value = forced ?? save.value.locale ?? guessLocale(navigator.languages ?? [navigator.language ?? 'en']);
  effect(() => {
    document.documentElement.lang = locale.value;
    document.title = t('shell.docTitle');
  });
  effect(() => {
    const { motion, text, sfx, music, voice, muted } = save.value.settings;
    const root = document.documentElement.dataset;
    // The resolved value, so a screen only has to look at [data-motion="less"]. data-motion-set says what was chosen.
    root.motion = calm() ? 'less' : 'full';
    root.motionSet = motion;
    root.text = text;
    audioSettings.value = { sfx, music, voice, muted: muted || !touched.value };
  });
}
/** Nothing sounds before the first touch or key, not even in a browser that would allow it. What the screen asked for starts then. */
export const touched = signal(false);
/** Story lines appear whole: chosen in the settings, and always with calm motion. */
export const wholeLines = () => calm() || save.value.settings.lines === 'whole';
