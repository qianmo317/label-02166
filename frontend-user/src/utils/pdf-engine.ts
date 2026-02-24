/**
 * PDF 渲染引擎 — 基于 PDF.js 2.10.377
 * PDF.js 通过 index.html 中的 <script> 标签加载到 window.pdfjsLib
 * 2.x UMD 版本无 private class fields，彻底避免 Vite 兼容性问题
 */

declare global {
  interface Window {
    pdfjsLib: any
  }
}

let resolveReady: (() => void) | null = null
const pdfjsReady = new Promise<void>((resolve) => {
  resolveReady = resolve
})

if (window.pdfjsLib) {
  resolveReady?.()
} else {
  window.addEventListener('pdfjs-ready', () => resolveReady?.(), { once: true })
}

function getPdfjs(): any {
  return window.pdfjsLib
}

async function ensureReady(): Promise<any> {
  await pdfjsReady
  return getPdfjs()
}

export interface PdfPageRenderResult {
  page: any
  pageNumber: number
  viewport: any
}

/** 预加载（等待 PDF.js 就绪） */
export async function preloadPdfjs(): Promise<void> {
  await ensureReady()
}

/** 加载 PDF 文档 */
export async function loadPdfDocument(url: string): Promise<any> {
  const pdfjs = await ensureReady()
  return pdfjs.getDocument({
    url,
    cMapUrl: '/pdfjs/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: '/pdfjs/standard_fonts/',
  }).promise
}

/** 渲染单页到 Canvas */
export async function renderPageToCanvas(
  page: any, canvas: HTMLCanvasElement, scale: number,
): Promise<PdfPageRenderResult> {
  const viewport = page.getViewport({ scale })
  const ctx = canvas.getContext('2d')!
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.floor(viewport.width * dpr)
  canvas.height = Math.floor(viewport.height * dpr)
  canvas.style.width = `${viewport.width}px`
  canvas.style.height = `${viewport.height}px`
  ctx.scale(dpr, dpr)
  await page.render({ canvasContext: ctx, viewport }).promise
  return { page, pageNumber: page.pageNumber, viewport }
}

/**
 * 构建 Text Layer — 核心：精确文字定位
 * 2.x API: pdfjsLib.renderTextLayer({ textContent, container, viewport, enhanceTextSelection })
 */
export async function buildTextLayer(
  page: any, container: HTMLDivElement, viewport: any,
): Promise<void> {
  const pdfjs = getPdfjs()
  const textContent = await page.getTextContent()
  container.innerHTML = ''
  container.style.width = `${viewport.width}px`
  container.style.height = `${viewport.height}px`
  pdfjs.renderTextLayer({
    textContent,
    container,
    viewport,
    enhanceTextSelection: true,
  })
}

/**
 * 构建 Annotation Layer
 * 2.x API: AnnotationLayer.render({ annotations, div, page, viewport, linkService })
 */
export async function buildAnnotationLayer(
  page: any, container: HTMLDivElement, viewport: any, _doc: any,
): Promise<void> {
  const pdfjs = getPdfjs()
  const annotations = await page.getAnnotations()
  if (!annotations.length) return
  container.innerHTML = ''
  container.style.width = `${viewport.width}px`
  container.style.height = `${viewport.height}px`
  try {
    pdfjs.AnnotationLayer.render({
      annotations,
      div: container,
      page,
      viewport: viewport.clone({ dontFlip: true }),
      linkService: {
        getDestinationHash: () => '#',
        getAnchorUrl: () => '#',
        addLinkAttributes: (link: HTMLAnchorElement, url: string) => {
          link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'
        },
        externalLinkEnabled: true,
        externalLinkRel: 'noopener noreferrer',
        externalLinkTarget: 2,
        isInPresentationMode: false,
      },
    })
  } catch { /* 注释层失败不影响核心功能 */ }
}
