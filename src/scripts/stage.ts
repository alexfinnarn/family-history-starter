// Moves each passage's pictures onto the stage, and shows the ones for the passage being read.
import { onReading, showStage } from './reading';

const stage = document.querySelector<HTMLElement>('#stage')!;
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')];
const panes = new Map<HTMLElement, HTMLElement>();
const homes = new Map<HTMLElement, HTMLElement>();

let latest: HTMLElement | undefined;
for (const scene of scenes) {
  const show = scene.querySelector<HTMLElement>('.show');
  if (show) {
    latest = document.createElement('div');
    latest.className = 'pane';
    latest.dataset.for = scene.id;
    homes.set(show, scene);
    latest.append(show);
    stage.append(latest);
  }
  // A passage with nothing of its own to show keeps the picture before it.
  if (latest) panes.set(scene, latest);
}

// A chapter with no pictures stays a plain page.
if (panes.size) {
  const [first] = panes.values();
  const show = (passage: HTMLElement) => {
    const next = panes.get(passage) ?? first;
    for (const pane of new Set(panes.values())) pane.toggleAttribute('data-shown', pane === next);
  };
  show(scenes[0]);
  showStage();
  stage.dataset.ready = '';
  onReading([document.querySelector<HTMLElement>('.opening')!, ...scenes], show);

  // Return pictures to their passages while printing so every document prints in order.
  addEventListener('beforeprint', () => {
    document.documentElement.classList.remove('has-stage');
    for (const [el, scene] of homes) scene.append(el);
  });
  addEventListener('afterprint', () => {
    for (const [el, scene] of homes) panes.get(scene)?.append(el);
    document.documentElement.classList.add('has-stage');
  });
}
