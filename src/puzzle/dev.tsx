// Private workbench for the puzzle lane, never part of the app. ?level=w1-p1&lang=vi&less=1&moves=3&faded=0.8&over={"tiles":[...]}
import { render } from 'preact';
import type { PuzzleLevel } from '@/contract/types';
import { allLevels, getLevel } from '@/content';
import { locale } from '@/i18n';
import '@/shell/shell.css';
import { LandLight } from '@/shell/parts';
import { PuzzleScreen } from './index';

const q = new URLSearchParams(location.search);
if (q.get('lang') === 'vi') locale.value = 'vi';
if (q.get('less')) document.documentElement.dataset.motion = 'less';
const base = getLevel(q.get('level') ?? allLevels.find((l) => l.kind === 'puzzle')!.id) as PuzzleLevel;
const level: PuzzleLevel = { ...base, ...JSON.parse(q.get('over') ?? '{}') };
if (q.get('ink')) setTimeout(() => window.__hanPuzzle!.state.ink = Number(q.get('ink')), 100);
if (q.get('moves')) level.moves = Number(q.get('moves'));
const app = document.getElementById('app')!, log = ((window as unknown as { __done: unknown[] }).__done = [] as unknown[]);
const land = Number(q.get('faded') ?? 0);
render(<LandLight.Provider value={land}><PuzzleScreen level={level} onDone={(r) => { log.push(r); render(<pre>{JSON.stringify(r, null, 1)}</pre>, app); }} onExit={() => { log.push('exit'); render(<p>exit</p>, app); }} /></LandLight.Provider>, app);
