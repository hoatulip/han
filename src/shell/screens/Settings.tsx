import { useRef, useState } from 'preact/hooks';
import { Icon } from '@/art';
import { sfx } from '@/audio';
import { locale, t } from '@/i18n';
import { exportText, flush, importText, resetAll, save, setSettings, storageWorks, update, type Motion, type TextSize } from '../store';
import { back, start } from '../router';
import { toast } from '../ui/bits';
import { Sheet } from '../ui/Sheet';
import { calm, wholeLines } from '../prefs';
import { LanguagePicker } from './Title';

function Choice<T extends string>({ label, name, value, options, onPick }: { label: string; name: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <fieldset class="choice"><legend>{label}</legend><div class="choice-row">
      {options.map(([v, text]) => <label key={v} class={v === value ? 'on' : ''}><input type="radio" name={name} checked={v === value} onChange={() => { onPick(v); sfx('tap'); }} /><span>{v === value && <Icon name="check" size={16} />}{text}</span></label>)}
    </div></fieldset>
  );
}

export function SettingsSheet() {
  const s = save.value.settings;
  const file = useRef<HTMLInputElement>(null);
  const [asking, setAsking] = useState(false);
  const volume = (key: 'sfx' | 'music' | 'voice') => (
    <label class="volume"><span>{t(`shell.volume.${key}`)}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(s[key] * 100)} disabled={s.muted} style={{ '--v': `${s[key] * 100}%` } as never}
        onInput={(e) => setSettings({ [key]: Number(e.currentTarget.value) / 100 })} onChange={() => sfx('tap')} /></label>
  );
  const download = async () => {
    const text = exportText();
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = 'hanling-progress.json';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t('shell.exported'));
    } catch { toast(t('shell.exportFailed')); }
  };
  const read = async (f: File | undefined) => {
    if (!f) return;
    const ok = f.size < 5_000_000 && importText(await f.text().catch(() => ''));
    if (ok && save.value.locale) locale.value = save.value.locale;
    toast(t(ok ? 'shell.imported' : 'shell.importBad'));
  };

  return (
    <Sheet tall label={t('shell.settings')} onClose={() => back()}>
      <div class="settings">
        <h2 class="hl-h1">{t('shell.settings')}</h2>
        <section><h3 class="hl-h3">{t('shell.iSpeak')}</h3><LanguagePicker onPick={(l) => { locale.value = l; update(() => ({ locale: l })); sfx('tap'); }} />
          {locale.value === 'vi' && <p class="hl-small">{t('shell.previewNote')}</p>}</section>
        <section><h3 class="hl-h3">{t('shell.sound')}</h3>
          <label class="switch"><span><Icon name={s.muted ? 'mute' : 'sound'} /> {t('shell.soundOn')}</span><input type="checkbox" role="switch" checked={!s.muted} onChange={(e) => { setSettings({ muted: !e.currentTarget.checked }); sfx('tap'); }} /><i aria-hidden="true" /></label>
          {volume('voice')}{volume('sfx')}{volume('music')}</section>
        <section><h3 class="hl-h3">{t('shell.comfort')}</h3>
          <Choice<TextSize> label={t('shell.textSize')} name="text" value={s.text} onPick={(text) => setSettings({ text })} options={[['normal', t('shell.text.normal')], ['large', t('shell.text.large')], ['largest', t('shell.text.largest')]]} />
          <Choice<Motion> label={t('shell.motion')} name="motion" value={s.motion} onPick={(motion) => setSettings({ motion })} options={[['device', t('shell.motions.device')], ['less', t('shell.motions.less')], ['full', t('shell.motions.full')]]} />
          <label class="switch"><span>{t('shell.wholeLines')}</span><input type="checkbox" role="switch" checked={wholeLines()} disabled={calm()} onChange={(e) => { setSettings({ lines: e.currentTarget.checked ? 'whole' : 'letters' }); sfx('tap'); }} /><i aria-hidden="true" /></label></section>
        <section><h3 class="hl-h3">{t('shell.progress')}</h3>
          {!storageWorks.value && <p class="hl-card is-flat is-hint">{t('shell.noStorage')}</p>}
          <p class="hl-small">{t('shell.progressNote')}</p>
          <div class="row wrap"><button class="hl-btn is-small" onClick={download}>{t('shell.export')}</button><button class="hl-btn is-small" onClick={() => file.current?.click()}>{t('shell.import')}</button></div>
          <input ref={file} type="file" accept="application/json,.json" class="sr" tabIndex={-1} aria-hidden="true" onChange={(e) => { void read(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} />
          {!asking ? <button class="hl-btn is-quiet is-small danger" onClick={() => setAsking(true)}>{t('shell.reset')}</button> : (
            <div class="hl-card is-flat is-bad" role="alert"><p><strong>{t('shell.resetAsk')}</strong></p><div class="row wrap">
              <button class="hl-btn is-small" autofocus onClick={() => setAsking(false)}>{t('shell.keep')}</button>
              <button class="hl-btn is-small is-bad" onClick={() => { resetAll(); flush(); start({ at: 'title' }); }}>{t('shell.resetYes')}</button></div></div>)}
        </section>
        <section><h3 class="hl-h3">{t('shell.parents')}</h3><p class="hl-body">{t('shell.parentsNote')}</p></section>
        <section><h3 class="hl-h3">{t('shell.about')}</h3><p class="hl-body">{t('shell.aboutNote')}</p>
          <details><summary>{t('shell.licences')}</summary><ul class="licences">
            <li>Make Me a Hanzi, hanzi-writer-data: Arphic Public License</li><li>hanzi-writer: MIT</li><li>Alegreya, Nunito: SIL Open Font License 1.1</li><li>Preact, ts-fsrs: MIT</li></ul></details></section>
      </div>
    </Sheet>
  );
}
