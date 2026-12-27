import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import * as goat from './goat.js';

type Mouse = { x: number; y: number; left: boolean; right: boolean };
type Screen = { l: number; r: number; b: number; moved: boolean };
type Surface = { id: string; l: number; r: number; t: number };
type State = { kind: string; mood: string; size: number; name: string; picking: boolean };

let left = false;
let right = false;

const mouse = (m: Mouse) => {
  goat.move(m.x, m.y);
  if (m.left !== left) {
    left = m.left;
    if (left) goat.down();
    else goat.up();
  }
  if (m.right !== right) {
    right = m.right;
    if (right) goat.rightDown();
  }
};

void document.fonts.load('700 17px "Baloo 2"', 'Dê');
await Promise.all([
  listen<Mouse>('mouse', (e) => mouse(e.payload)),
  listen<Screen>('screen', (e) => goat.setScreen(e.payload, e.payload.moved)),
  listen<Surface[]>('surfaces', (e) => goat.setSurfaces(e.payload)),
  listen<number>('glide', (e) => goat.hold(e.payload)),
  listen<string>('kind', (e) => goat.pickKind(e.payload)),
  listen('animal', () => goat.openPicker()),
  listen('next-kind', () => goat.nextKind()),
  listen<string>('mood', (e) => goat.chooseMood(e.payload)),
  listen<number>('size', (e) => goat.setSize(e.payload)),
]);
goat.start(
  (state: State) => invoke('state_changed', state),
  (on: boolean) => invoke('set_interactive', { on }),
  (on?: boolean) => invoke<boolean>('startup', { on }),
);
if (import.meta.env.DEV) Object.assign(window, { __goat: { ...goat.debug, ...goat } });
