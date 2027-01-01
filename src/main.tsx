import './shell/errors';
import { render } from 'preact';
import '@/art/tokens.css';
import './shell/shell.css';
import { boot } from './shell/boot';
import { App } from './shell/App';

boot();
render(<App />, document.getElementById('app')!);
