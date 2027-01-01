import { useEffect, useRef } from 'preact/hooks';
import { Icon, type IconName } from '@/art';
import { t } from '@/i18n';
import { route, swap, type Route } from './router';
import { dueNow, save, storageWorks } from './store';
import { sfx } from '@/audio';
import { Boundary, PlayScreen, WriteScreen } from './screens/Play';
import { AlbumScreen } from './screens/Album';
import { MapScreen } from './screens/Map';
import { RecallHome } from './screens/Recall';
import { SettingsSheet } from './screens/Settings';
import { TitleScreen } from './screens/Title';
import { toast, Toaster } from './ui/bits';

type Tab = 'map' | 'scroll' | 'recall';
const tabs: { at: Tab; icon: IconName }[] = [{ at: 'map', icon: 'map' }, { at: 'scroll', icon: 'grove' }, { at: 'recall', icon: 'recall' }];

export function App() {
  const r = route.value;
  const tab = useRef<Tab>('map');
  if (r.at === 'map' || r.at === 'scroll' || r.at === 'recall') tab.current = r.at;
  const warned = useRef(false);
  useEffect(() => { if (!storageWorks.value && !warned.current && r.at === 'map') { warned.current = true; toast(t('shell.noStorageToast')); } }, [r.at]);

  return (
    <div class="hl app">
      <Boundary key={toKey(r, tab.current)} onCrash={() => { toast(t('shell.crashed')); if (r.at !== 'map') swap({ at: 'map' }); }} fallback={<Broken />}>
        {screen(r, tab.current)}
      </Boundary>
      <Toaster />
    </div>
  );
}

const toKey = (r: Route, tab: Tab) => (r.at === 'settings' ? tab : r.at === 'story' ? 'map' : r.at === 'play' ? `play ${r.level}` : r.at);

function screen(r: Route, tab: Tab) {
  if (r.at === 'title') return <TitleScreen />;
  if (r.at === 'play') return <PlayScreen key={r.level} levelId={r.level} />;
  if (r.at === 'write') return <WriteScreen glyph={r.glyph} />;
  const at = r.at === 'settings' ? tab : r.at === 'story' ? 'map' : r.at;
  const busy = r.at === 'recall' && r.go;
  return (
    <div class="tabs">
      {at === 'map' ? <MapScreen /> : at === 'scroll' ? <AlbumScreen /> : <RecallHome />}
      {!busy && <Nav at={at} />}
      {r.at === 'settings' && <SettingsSheet />}
    </div>
  );
}

function Nav({ at }: { at: Tab }) {
  const waiting = dueNow(save.value).length;
  return (
    <nav class="nav" aria-label={t('shell.nav')}>
      {tabs.map((x) => (
        <button key={x.at} class="nav-tab" aria-current={x.at === at ? 'page' : undefined} onClick={() => { if (x.at !== at) { sfx('tap'); swap({ at: x.at }); } }}>
          <span class="nav-icon"><Icon name={x.icon} size={28} />{x.at === 'recall' && waiting > 0 && <b class="badge" aria-label={t('shell.badge', { n: waiting })}>{waiting}</b>}</span>
          <span>{t(`shell.tab.${x.at}`)}</span>
        </button>
      ))}
    </nav>
  );
}

/** Only seen if the map itself cannot be drawn. Never a blank page. */
function Broken() {
  return <main class="screen waiting"><p class="hl-h2" role="alert">{t('shell.crashed')}</p><button class="hl-btn is-primary" onClick={() => location.reload()}>{t('shell.reload')}</button></main>;
}
