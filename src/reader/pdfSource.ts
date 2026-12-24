import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export interface PdfBook {
  doc: PDFDocumentProxy;
  pageCount: number;
  /** width / height of the first page */
  aspect: number;
}

export async function openPdf(source: string | ArrayBuffer): Promise<PdfBook> {
  const task =
    typeof source === 'string'
      ? pdfjs.getDocument({ url: source })
      : pdfjs.getDocument({ data: new Uint8Array(source.slice(0)) }); // copy: the worker takes ownership
  const doc = await task.promise;
  const first = await doc.getPage(1);
  const vp = first.getViewport({ scale: 1 });
  return { doc, pageCount: doc.numPages, aspect: vp.width / vp.height };
}

/**
 * Renders one PDF page to a JPEG object URL at the given pixel height.
 * Images (not live canvases) are used so the flip engine can move and clip
 * them every frame without re-rasterising.
 */
export async function renderPageToUrl(
  book: PdfBook,
  pageNumber: number,
  targetHeightPx: number,
): Promise<string> {
  const page = await book.doc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: targetHeightPx / base.height });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext('2d', { alpha: false })!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
      'image/jpeg',
      0.9,
    ),
  );
  canvas.width = canvas.height = 0;
  page.cleanup();
  return URL.createObjectURL(blob);
}
