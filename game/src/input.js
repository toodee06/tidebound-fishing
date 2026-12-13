// Keyboard and mouse, unified into press / hold / release plus clickable
// button regions that the UI registers each frame. Space and the mouse
// button are the same "action" input: hold to charge and reel, tap to hook.
import { W, H } from './config.js';

export function createInput(canvas, handlers) {
  const state = {
    actionHeld: false,
    actionPressedAt: 0,
    mouse: { x: W / 2, y: H / 2 },
    buttons: [], // {x, y, w, h, id} rebuilt by ui.js every frame
  };

  const toGame = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const press = (x, y) => {
    handlers.onGesture();
    const hit = [...state.buttons].reverse().find(
      (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
    );
    if (hit) { handlers.onButton(hit.id); return; }
    if (!state.actionHeld) {
      state.actionHeld = true;
      state.actionPressedAt = performance.now();
      handlers.onActionPress();
    }
  };
  const release = () => {
    if (state.actionHeld) {
      state.actionHeld = false;
      handlers.onActionRelease();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    state.mouse = p;
    press(p.x, p.y);
  });
  window.addEventListener('pointerup', release);
  canvas.addEventListener('pointermove', (e) => { state.mouse = toGame(e); });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') {
      e.preventDefault();
      handlers.onGesture();
      if (!state.actionHeld) {
        state.actionHeld = true;
        state.actionPressedAt = performance.now();
        handlers.onActionPress();
      }
    } else {
      handlers.onGesture();
      handlers.onKey(e.code);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { e.preventDefault(); release(); }
  });

  return state;
}
