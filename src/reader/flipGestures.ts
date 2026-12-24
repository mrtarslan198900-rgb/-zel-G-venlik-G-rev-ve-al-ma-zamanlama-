import type {
  PageFlip,
  Point,
} from 'page-flip/dist/js/page-flip.module.js';

/**
 * Finger/mouse handling for StPageFlip.
 *
 * The library's own touch handler waits 250 ms before the page starts to
 * follow the finger and finishes every release with a linear animation. Here
 * the page follows the finger from the first few pixels, a quick flick
 * completes (or cancels) the turn according to its velocity, and every
 * animation is eased.
 */

const DRAG_START_PX = 8; // movement before a touch counts as a drag
const HORIZONTAL_BIAS = 1.15; // |dx| must beat |dy| by this much to start a turn
const FLING_VELOCITY = 0.3; // px/ms: a flick at least this fast decides the turn
const FLING_MIN_TRAVEL = 30; // px: a flick must also travel this far
const TAP_MAX_MS = 350;

type Easing = (t: number) => number;
const easeOutCubic: Easing = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic: Easing = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

interface Sample {
  x: number;
  t: number;
}

/**
 * Replaces the library's linear flip animation with an eased one. When the
 * finger lets go mid-turn the page keeps its momentum and slows down
 * (ease-out); a turn started from rest speeds up and slows down (ease-in-out).
 */
function installEasedAnimation(pf: PageFlip, releaseState: { velocity: number | null }) {
  const fc = pf.flipController;
  fc.animateFlippingTo = function (from: Point, to: Point, isTurned: boolean, needReset = true) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    const rect = fc.getBoundsRect();
    const fullTime = pf.getSettings().flippingTime ?? 900;
    const fraction = Math.min(1, distance / (2 * rect.pageWidth));

    const fromRelease = releaseState.velocity !== null;
    let duration = fullTime * (0.35 + 0.65 * fraction);
    if (fromRelease) {
      const v = Math.abs(releaseState.velocity!);
      // Ease-out starts at 3x average speed: match the finger's speed.
      if (v > 0.05) duration = Math.min(duration, (3 * distance) / v);
      duration = Math.max(160, duration);
    }
    releaseState.velocity = null;
    const ease = fromRelease ? easeOutCubic : easeInOutCubic;

    const steps = Math.max(12, Math.min(240, Math.round(duration / 8)));
    const frames: Array<() => void> = [];
    for (let i = 1; i <= steps; i++) {
      const k = ease(i / steps);
      const p = { x: from.x + dx * k, y: from.y + dy * k };
      frames.push(() => fc.do(p));
    }

    fc.render.startAnimation(frames, duration, () => {
      if (!fc.calc) return;
      if (isTurned) {
        if (fc.calc.getDirection() === 1) fc.app.turnToPrevPage();
        else fc.app.turnToNextPage();
      }
      if (needReset) {
        fc.render.setBottomPage(null);
        fc.render.setFlippingPage(null);
        fc.render.clearShadow();
        fc.setState('read');
        fc.reset();
      }
    });
  };
}

export function attachFlipGestures(
  pf: PageFlip,
  host: HTMLElement,
  onTap: () => void,
): () => void {
  const releaseState = { velocity: null as number | null };
  installEasedAnimation(pf, releaseState);

  let pointerId: number | null = null;
  let phase: 'idle' | 'pending' | 'drag' | 'ignored' = 'idle';
  let start = { x: 0, y: 0, t: 0 };
  let samples: Sample[] = [];

  const isGrabbable = () => {
    const st = pf.getState();
    return st === 'read' || st === 'fold_corner';
  };

  const toBookPoint = (e: PointerEvent): Point => {
    const r = pf.getUI().getDistElement().getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const velocityX = (): number => {
    if (samples.length < 2) return 0;
    const last = samples[samples.length - 1];
    let first = samples[0];
    for (const s of samples) {
      if (last.t - s.t <= 120) {
        first = s;
        break;
      }
    }
    const dt = last.t - first.t;
    return dt > 0 ? (last.x - first.x) / dt : 0;
  };

  const onDown = (e: PointerEvent) => {
    if (pointerId !== null) return; // ignore second finger
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerId = e.pointerId;
    start = { x: e.clientX, y: e.clientY, t: performance.now() };
    samples = [{ x: e.clientX, t: start.t }];
    // A page that is still settling can't be grabbed; that touch is not a tap either.
    phase = isGrabbable() ? 'pending' : 'ignored';
    host.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent) => {
    if (pointerId === null) {
      // Mouse hover: let the corner lift slightly as a hint.
      if (e.pointerType === 'mouse' && pf.getState() !== 'flipping') {
        pf.userMove(toBookPoint(e), false);
      }
      return;
    }
    if (e.pointerId !== pointerId) return;
    const now = performance.now();
    samples.push({ x: e.clientX, t: now });
    if (samples.length > 12) samples.shift();

    if (phase === 'pending') {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) < DRAG_START_PX) return;
      if (Math.abs(dx) > Math.abs(dy) * HORIZONTAL_BIAS && isGrabbable()) {
        phase = 'drag';
        const r = pf.getUI().getDistElement().getBoundingClientRect();
        pf.startUserTouch({ x: start.x - r.left, y: start.y - r.top });
      } else {
        phase = 'ignored'; // mostly vertical: never turns a page
        return;
      }
    }
    if (phase === 'drag') {
      e.preventDefault();
      pf.userMove(toBookPoint(e), true);
    }
  };

  const finish = (e: PointerEvent, cancelled: boolean) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
    const p = toBookPoint(e);

    if (phase === 'pending' && !cancelled && performance.now() - start.t < TAP_MAX_MS) {
      phase = 'idle';
      onTap();
      return;
    }
    if (phase !== 'drag') {
      phase = 'idle';
      return;
    }
    phase = 'idle';

    const fc = pf.flipController;
    const calc = fc.calc;
    if (!calc) {
      pf.userStop(p, true);
      return;
    }
    samples.push({ x: e.clientX, t: performance.now() });
    const travel = Math.abs(e.clientX - start.x);
    const vx = cancelled || travel < FLING_MIN_TRAVEL ? 0 : velocityX();
    const forward = calc.getDirection() === 0;
    const towardTurn = forward ? vx < -FLING_VELOCITY : vx > FLING_VELOCITY;
    const towardBack = forward ? vx > FLING_VELOCITY : vx < -FLING_VELOCITY;
    const pos = calc.getPosition();
    const rect = fc.getBoundsRect();
    // Released slowly: turn if the page is past the spine (two pages) or
    // past the middle of the page (single page).
    const threshold = pf.getOrientation() === 'portrait' ? rect.pageWidth / 2 : 0;
    const turn = cancelled ? false : towardTurn ? true : towardBack ? false : pos.x <= threshold;

    const y = calc.getCorner() === 'bottom' ? rect.height : 0;
    releaseState.velocity = vx;
    fc.animateFlippingTo(pos, { x: turn ? -rect.pageWidth : rect.pageWidth, y }, turn);
    pf.userStop(p, true); // only clears the "finger down" flag
  };

  const onUp = (e: PointerEvent) => finish(e, false);
  const onCancel = (e: PointerEvent) => finish(e, true);
  const onLeave = (e: PointerEvent) => {
    // Mouse left the book while a corner was lifted: let it fall back.
    if (pointerId === null && e.pointerType === 'mouse' && pf.getState() === 'fold_corner') {
      pf.userMove({ x: -10000, y: -10000 }, false);
    }
  };
  const blockContext = (e: Event) => e.preventDefault();

  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onCancel);
  host.addEventListener('pointerleave', onLeave);
  host.addEventListener('contextmenu', blockContext);
  host.addEventListener('dragstart', blockContext);

  return () => {
    host.removeEventListener('pointerdown', onDown);
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerup', onUp);
    host.removeEventListener('pointercancel', onCancel);
    host.removeEventListener('pointerleave', onLeave);
    host.removeEventListener('contextmenu', blockContext);
    host.removeEventListener('dragstart', blockContext);
  };
}
