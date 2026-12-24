// Minimal typings for page-flip 2.0.7 (StPageFlip), which ships without types.
// Only the parts this app uses are declared. Some are internal members of the
// library; the version is pinned in package.json for that reason.
declare module 'page-flip/dist/js/page-flip.module.js' {
  export interface Point {
    x: number;
    y: number;
  }

  export interface PageFlipSettings {
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    swipeDistance?: number;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    startPage?: number;
  }

  export interface BoundsRect {
    left: number;
    top: number;
    width: number;
    height: number;
    pageWidth: number;
  }

  export interface FlipCalculation {
    getPosition(): Point;
    getCorner(): 'top' | 'bottom';
    /** 0 = forward, 1 = back */
    getDirection(): 0 | 1;
  }

  export interface Render {
    startAnimation(frames: Array<() => void>, duration: number, onEnd: () => void): void;
    setBottomPage(p: unknown): void;
    setFlippingPage(p: unknown): void;
    clearShadow(): void;
    getRect(): BoundsRect;
  }

  export interface FlipController {
    calc: FlipCalculation | null;
    render: Render;
    app: PageFlip;
    getBoundsRect(): BoundsRect;
    getState(): string;
    setState(s: string): void;
    do(p: Point): void;
    reset(): void;
    animateFlippingTo(from: Point, to: Point, isTurned: boolean, needReset?: boolean): void;
  }

  export interface UI {
    getDistElement(): HTMLElement;
  }

  export class PageFlip {
    constructor(el: HTMLElement, settings: PageFlipSettings);
    flipController: FlipController;
    loadFromHTML(items: HTMLElement[] | NodeListOf<HTMLElement>): void;
    destroy(): void;
    update(): void;
    getUI(): UI;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getOrientation(): 'portrait' | 'landscape';
    getState(): string;
    getSettings(): PageFlipSettings;
    turnToPrevPage(): void;
    turnToNextPage(): void;
    startUserTouch(p: Point): void;
    userMove(p: Point, isTouch: boolean): void;
    userStop(p: Point, isSwipe?: boolean): void;
    on(event: 'flip' | 'changeState' | 'changeOrientation' | 'init' | 'update', cb: (e: { data: unknown }) => void): this;
  }
}
