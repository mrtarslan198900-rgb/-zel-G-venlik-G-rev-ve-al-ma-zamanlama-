import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Maximize, Minimize } from 'lucide-react';
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';
import { openPdf, renderPageToUrl, type PdfBook } from './pdfSource';
import { attachFlipGestures } from './flipGestures';
import './bookReader.css';

export interface ReaderBook {
  id: string;
  title: string;
  source: string | ArrayBuffer;
}

interface Props {
  book: ReaderBook;
  onClose: () => void;
}

const PRELOAD_BEHIND = 3;
const PRELOAD_AHEAD = 6;
const KEEP_RANGE = 14; // pages farther than this are released from memory

const progressKey = (id: string) => `kalkan_reader_page_${id}`;

interface PageSlot {
  el: HTMLDivElement;
  img: HTMLImageElement;
}

export function BookReader({ book, onClose }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [toolsOpen, setToolsOpen] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);
  const [pageInfo, setPageInfo] = useState({ index: 0, count: 0, landscape: true });
  const [fullscreen, setFullscreen] = useState(false);

  const toggleTools = useCallback(() => {
    setHintVisible(false);
    setToolsOpen((v) => !v);
  }, []);

  useEffect(() => {
    const host = hostRef.current!;
    let disposed = false;
    let pdf: PdfBook | null = null;
    let pf: PageFlip | null = null;
    let detachGestures: (() => void) | null = null;
    let slots: PageSlot[] = [];
    const urls = new Map<number, string>(); // page index -> rendered image
    let queue: number[] = [];
    let pumping = false;
    let renderHeight = 0;
    let layoutKey = '';
    let currentIndex = 0;

    const applyUrl = (i: number) => {
      const slot = slots[i];
      const url = urls.get(i);
      if (!slot || !url || slot.img.getAttribute('src') === url) return;
      slot.img.src = url;
      slot.el.classList.add('is-loaded');
    };

    const pump = async () => {
      if (pumping || !pdf) return;
      pumping = true;
      while (queue.length && !disposed) {
        const i = queue.shift()!;
        if (urls.has(i)) {
          applyUrl(i);
          continue;
        }
        const height = renderHeight;
        try {
          const url = await renderPageToUrl(pdf, i + 1, height);
          if (disposed || height !== renderHeight) {
            URL.revokeObjectURL(url);
            continue;
          }
          // Decode before swapping in, so a page never flashes empty mid-flip.
          const probe = new Image();
          probe.src = url;
          await probe.decode().catch(() => undefined);
          urls.set(i, url);
          applyUrl(i);
        } catch (err) {
          console.error(err);
          slots[i]?.el.classList.add('is-error');
        }
      }
      pumping = false;
    };

    const schedule = (current: number) => {
      const wanted: number[] = [];
      // Nearest pages first: the open spread, then forward, then behind.
      for (let d = 0; d <= PRELOAD_AHEAD; d++) wanted.push(current + d);
      for (let d = 1; d <= PRELOAD_BEHIND; d++) wanted.push(current - d);
      queue = wanted.filter((i) => i >= 0 && i < slots.length);
      urls.forEach((url, i) => {
        if (Math.abs(i - current) > KEEP_RANGE) {
          URL.revokeObjectURL(url);
          urls.delete(i);
          slots[i]?.img.removeAttribute('src');
          slots[i]?.el.classList.remove('is-loaded');
        }
      });
      void pump();
    };

    /** Page size and single/double layout that best fill the stage. */
    const measure = () => {
      const aspect = pdf!.aspect;
      const W = host.clientWidth;
      const H = host.clientHeight;
      const spreadH = Math.min(H, W / 2 / aspect);
      const singleH = Math.min(H, W / aspect);
      const spread = spreadH >= singleH * 0.72;
      const h = Math.floor(spread ? spreadH : singleH);
      const w = Math.floor(h * aspect);
      return { spread, w, h, key: `${spread}:${w}x${h}` };
    };

    const teardown = () => {
      detachGestures?.();
      detachGestures = null;
      try {
        pf?.destroy();
      } catch {
        /* already removed */
      }
      pf = null;
      host.replaceChildren();
      slots = [];
    };

    const build = () => {
      if (!pdf || disposed) return;
      const { spread, w, h, key } = measure();
      if (w < 50 || h < 50) return;
      layoutKey = key;
      teardown();

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const wantedHeight = Math.min(2400, Math.max(700, Math.round(h * dpr)));
      if (wantedHeight > renderHeight * 1.25 || wantedHeight < renderHeight * 0.6) {
        urls.forEach((u) => URL.revokeObjectURL(u));
        urls.clear();
        renderHeight = wantedHeight;
      }

      const bookEl = document.createElement('div');
      bookEl.className = 'reader-book';
      bookEl.style.width = `${spread ? w * 2 : w}px`;
      bookEl.style.height = `${h}px`;
      host.appendChild(bookEl);

      for (let i = 0; i < pdf.pageCount; i++) {
        const el = document.createElement('div');
        el.className = 'reader-page';
        if (i === 0 || i === pdf.pageCount - 1) el.dataset.density = 'hard';
        const img = document.createElement('img');
        img.alt = `Sayfa ${i + 1}`;
        img.draggable = false;
        const num = document.createElement('span');
        num.className = 'reader-page__placeholder';
        num.textContent = String(i + 1);
        el.append(num, img);
        bookEl.appendChild(el);
        slots.push({ el, img });
      }
      urls.forEach((_, i) => applyUrl(i));

      pf = new PageFlip(bookEl, {
        width: w,
        height: h,
        size: 'fixed',
        usePortrait: true, // book narrower than two pages -> single page
        autoSize: false,
        showCover: true,
        drawShadow: true,
        maxShadowOpacity: 0.4,
        flippingTime: 900,
        mobileScrollSupport: false,
        useMouseEvents: false, // gestures are handled in flipGestures.ts
        showPageCorners: true,
        disableFlipByClick: true,
        startPage: currentIndex,
      });
      // The library forces a min-width of two pages; the element is sized above.
      bookEl.style.minWidth = '0';
      pf.loadFromHTML(slots.map((s) => s.el));

      const sync = () => {
        if (!pf) return;
        currentIndex = pf.getCurrentPageIndex();
        setPageInfo({
          index: currentIndex,
          count: pf.getPageCount(),
          landscape: pf.getOrientation() === 'landscape',
        });
        localStorage.setItem(progressKey(book.id), String(currentIndex));
        schedule(currentIndex);
      };
      pf.on('flip', sync);
      detachGestures = attachFlipGestures(pf, host, toggleTools);
      sync();
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!pdf || disposed) return;
        if (pf && pf.getState() !== 'read') return onResize();
        if (measure().key !== layoutKey) build();
      }, 200);
    };
    const ro = new ResizeObserver(onResize);

    (async () => {
      try {
        pdf = await openPdf(book.source);
        if (disposed) return;
        const saved = Number(localStorage.getItem(progressKey(book.id)) || 0);
        currentIndex = Number.isFinite(saved)
          ? Math.min(Math.max(0, Math.floor(saved)), pdf.pageCount - 1)
          : 0;
        build();
        ro.observe(host);
        setStatus('ready');
      } catch (err) {
        console.error(err);
        if (!disposed) setStatus('error');
      }
    })();

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      teardown();
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
      void pdf?.doc.loadingTask.destroy();
    };
  }, [book, toggleTools]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const t = window.setTimeout(() => setHintVisible(false), 4500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  const { index, count, landscape } = pageInfo;
  let pageLabel = '';
  if (count) {
    const pairWithNext = landscape && index > 0 && index < count - 1;
    pageLabel = pairWithNext ? `${index + 1}–${index + 2} / ${count}` : `${index + 1} / ${count}`;
  }

  return (
    <div className="reader-root" role="dialog" aria-modal="true" aria-label={book.title}>
      <div ref={hostRef} className="reader-stage" />

      {status === 'loading' && (
        <div className="reader-status" aria-live="polite">
          <span className="reader-spinner" aria-hidden="true" />
          Kitap hazırlanıyor…
        </div>
      )}
      {status === 'error' && (
        <div className="reader-status" role="alert">
          <p>Bu PDF açılamadı.</p>
          <button type="button" className="reader-chip" onClick={onClose}>
            Kitaplığa dön
          </button>
        </div>
      )}

      {status === 'ready' && (
        <div className={`reader-hint ${hintVisible ? 'is-visible' : ''}`} aria-hidden={!hintVisible}>
          Sayfayı kenarından tutup çevirin · Araçlar için bir kez dokunun
        </div>
      )}

      <div className={`reader-tools ${toolsOpen ? 'is-open' : ''}`} aria-hidden={!toolsOpen}>
        <button
          type="button"
          className="reader-chip"
          onClick={onClose}
          tabIndex={toolsOpen ? 0 : -1}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kitaplık
        </button>
        <div className="reader-title">
          <span className="truncate">{book.title}</span>
          {pageLabel && <span className="reader-pages tabular-nums">{pageLabel}</span>}
        </div>
        <button
          type="button"
          className="reader-chip reader-chip--icon"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          tabIndex={toolsOpen ? 0 : -1}
        >
          {fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
