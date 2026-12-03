import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageFlip } from 'page-flip';
import 'page-flip/src/Style/stPageFlip.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { KITCHEN_MENU_PAGES, BAR_MENU_PAGES } from '../data/flipbookPages';
import type { FlipbookPage } from '../types/menu';
import { RESTAURANT } from '../data/restaurant';
import './MenuFlipbook.css';

interface FlipbookRenderPage extends FlipbookPage {
  type?: string;
}

function createPageNode(pageData: FlipbookRenderPage, index: number, totalPages: number): HTMLDivElement {
  const pageEl = document.createElement('div');
  pageEl.className = `flip-page ${pageData.hard ? 'flip-page--hard' : 'flip-page--soft'} ${
    index % 2 === 0 ? 'flip-page--odd' : 'flip-page--even'
  }`;
  pageEl.setAttribute('data-density', pageData.hard ? 'hard' : 'soft');
  pageEl.setAttribute('data-page-index', String(index));

  const inner = document.createElement('div');
  inner.className = 'flip-page__inner';

  if (pageData.type === 'endpaper') {
    inner.classList.add('flip-page__inner--endpaper');
    inner.innerHTML = `
      <div class="endpaper-frame">
        <div class="endpaper-crest">SEA. FIRE. SALT.</div>
        <div class="endpaper-sub">LIVE KITCHEN &amp; BAR</div>
        <div class="endpaper-rule"></div>
        <p class="endpaper-quote">“We Believe in Great Service,<br/>Not in Service Charge.”</p>
        <p class="endpaper-tax">Govt. Taxes as Applicable</p>
        <div class="endpaper-divider"></div>
        <p class="endpaper-address">
          Oracle Business Hub, Road No. 16/Z,<br/>
          Wagle Estate, Thane West,<br/>
          Maharashtra 400604, India.
        </p>
        <p class="endpaper-phone">${RESTAURANT.phoneDisplay}</p>
      </div>
    `;
  } else {
    const loader = document.createElement('div');
    loader.className = 'flip-page__loader';
    loader.innerHTML = '<span></span>';

    const img = document.createElement('img');
    img.className = 'flip-page__img';
    img.alt = pageData.alt || pageData.title || '';
    img.draggable = false;
    img.decoding = 'sync';
    img.setAttribute('data-src', pageData.src);

    img.addEventListener('load', () => {
      loader.classList.add('is-hidden');
    });

    inner.appendChild(loader);
    inner.appendChild(img);
  }

  const spineShadow = document.createElement('div');
  spineShadow.className = 'flip-page__spine-shadow';
  spineShadow.setAttribute('aria-hidden', 'true');
  inner.appendChild(spineShadow);

  const paperTexture = document.createElement('div');
  paperTexture.className = 'flip-page__paper-grain';
  paperTexture.setAttribute('aria-hidden', 'true');
  inner.appendChild(paperTexture);

  if (!pageData.hard && pageData.type !== 'endpaper') {
    const folio = document.createElement('span');
    folio.className = 'flip-page__folio';
    folio.textContent = `${index} / ${totalPages - 2}`;
    inner.appendChild(folio);
  }

  pageEl.appendChild(inner);
  return pageEl;
}

export function MenuFlipbook() {
  const { hash } = useLocation();

  const initialHashTarget = useMemo(() => {
    const hashMap: Record<string, { mode: string; page: number }> = {
      '#cover': { mode: 'kitchen', page: 0 },
      '#seafood-specialities': { mode: 'kitchen', page: 7 },
      '#non-vegetarian-starters': { mode: 'kitchen', page: 5 },
      '#biryani-thali-and-rice': { mode: 'kitchen', page: 15 },
      '#desserts': { mode: 'kitchen', page: 21 },
      '#mains': { mode: 'kitchen', page: 9 },
      '#bar': { mode: 'bar', page: 0 },
    };
    return hashMap[hash] || null;
  }, [hash]);

  const bookMode = initialHashTarget?.mode || 'kitchen';
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [currentPage, setCurrentPage] = useState(() => {
    if (initialHashTarget) return initialHashTarget.page;
    return typeof window !== 'undefined' && window.innerWidth >= 860 ? 1 : 0;
  });
  const [isFlipping, setIsFlipping] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<any>(null);
  const pageNodesRef = useRef<HTMLDivElement[]>([]);
  const preloadedUrlsRef = useRef<Set<string>>(new Set());
  const currentPageRef = useRef<number>(currentPage);

  const pages = bookMode === 'kitchen' ? KITCHEN_MENU_PAGES : BAR_MENU_PAGES;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const w = window.innerWidth;
        setViewportWidth((prev) => (Math.abs(prev - w) < 12 ? prev : w));
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const syncLazyImages = useCallback(
    (centerIdx: number) => {
      const nodes = pageNodesRef.current;
      if (!nodes.length) return;

      const mountStart = Math.max(0, centerIdx - 2);
      const mountEnd = Math.min(nodes.length - 1, centerIdx + 4);

      for (let i = mountStart; i <= mountEnd; i++) {
        const img = nodes[i]?.querySelector('img[data-src]');
        const dataSrc = img?.getAttribute('data-src');
        if (img && dataSrc && !img.getAttribute('src')) {
          img.setAttribute('src', dataSrc);
        }
      }

      const preloadStart = Math.max(0, centerIdx - 4);
      const preloadEnd = Math.min(nodes.length - 1, centerIdx + 6);
      for (let i = preloadStart; i <= preloadEnd; i++) {
        const page = pages[i];
        if (page?.src && !preloadedUrlsRef.current.has(page.src)) {
          preloadedUrlsRef.current.add(page.src);
          const pre = new Image();
          pre.decoding = 'async';
          pre.src = page.src;
        }
      }
    },
    [pages]
  );

  const bookMetrics = useMemo(() => {
    const isKitchen = bookMode === 'kitchen';
    const aspect = isKitchen ? 860 / 1140 : 355 / 498;

    if (viewportWidth < 860) {
      const w = Math.max(250, Math.min(430, viewportWidth - 44));
      return {
        pageWidth: w,
        pageHeight: Math.round(w / aspect),
        isSingle: true,
      };
    }

    const maxDesktopW = isKitchen ? 460 : 400;
    const horizontalChrome = viewportWidth < 960 ? 96 : 210;
    const w = Math.max(320, Math.min(maxDesktopW, Math.floor((viewportWidth - horizontalChrome) / 2)));
    return {
      pageWidth: w,
      pageHeight: Math.round(w / aspect),
      isSingle: false,
    };
  }, [bookMode, viewportWidth]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    stage.innerHTML = '';
    const host = document.createElement('div');
    host.className = 'flipbook-host';
    stage.appendChild(host);

    const nodes = pages.map((p, idx) => {
      const node = createPageNode(p, idx, pages.length);
      host.appendChild(node);
      return node;
    });
    pageNodesRef.current = nodes;

    const initialStart = Math.min(
      pages.length - 1,
      Math.max(0, currentPageRef.current)
    );

    const flipInstance = new PageFlip(host, {
      width: bookMetrics.pageWidth,
      height: bookMetrics.pageHeight,
      size: 'fixed',
      minWidth: bookMetrics.pageWidth,
      maxWidth: bookMetrics.pageWidth,
      minHeight: bookMetrics.pageHeight,
      maxHeight: bookMetrics.pageHeight,
      startPage: initialStart,
      drawShadow: true,
      flippingTime: 780,
      usePortrait: bookMetrics.isSingle,
      startZIndex: 2,
      autoSize: true,
      maxShadowOpacity: 0.58,
      showCover: bookMode === 'kitchen',
      mobileScrollSupport: true,
      swipeDistance: 28,
      clickEventForward: true,
      useMouseEvents: true,
      showPageCorners: true,
      disableFlipByClick: false,
    });

    flipInstance.loadFromHTML(nodes);
    syncLazyImages(initialStart);

    flipInstance.on('flip', (e: { data: number }) => {
      const nextIdx = e.data;
      currentPageRef.current = nextIdx;
      setCurrentPage(nextIdx);
      setIsFlipping(false);
      syncLazyImages(nextIdx);
    });

    flipInstance.on('changeState', (e: { data: string }) => {
      const st = e.data;
      setIsFlipping(st === 'flipping' || st === 'user_fold');
    });

    pageFlipRef.current = flipInstance;

    return () => {
      try {
        flipInstance.destroy();
      } catch {
        // Ignore teardown edge cases
      }
      pageFlipRef.current = null;
      pageNodesRef.current = [];
      stage.innerHTML = '';
    };
  }, [pages, bookMetrics, syncLazyImages, bookMode]);

  const goPrev = useCallback(() => {
    syncLazyImages(Math.max(0, currentPageRef.current - 2));
    pageFlipRef.current?.flipPrev('top');
  }, [syncLazyImages]);

  const goNext = useCallback(() => {
    syncLazyImages(Math.min(pages.length - 1, currentPageRef.current + 2));
    pageFlipRef.current?.flipNext('top');
  }, [syncLazyImages, pages.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const isAtStart = currentPage <= 0;
  const isAtEnd = currentPage >= pages.length - 1;
  const hasHardCoverMode = bookMode === 'kitchen';
  const isCoverFront = !bookMetrics.isSingle && hasHardCoverMode && currentPage === 0;
  const isCoverBack =
    !bookMetrics.isSingle && hasHardCoverMode && currentPage >= pages.length - 1;
  const isSingleDisplay = bookMetrics.isSingle || isCoverFront || isCoverBack;

  const bookCanvasWidth = bookMetrics.isSingle
    ? bookMetrics.pageWidth
    : bookMetrics.pageWidth * 2;
  const coverCenterOffsetX =
    isFlipping || bookMetrics.isSingle
      ? 0
      : isCoverFront
      ? -bookMetrics.pageWidth / 2
      : isCoverBack
      ? bookMetrics.pageWidth / 2
      : 0;

  return (
    <div className="flipbook-shell">
      <div className="flipbook-theater">
        <button
          type="button"
          className="book-side-arrow book-side-arrow--prev"
          onClick={goPrev}
          disabled={isAtStart}
          aria-label="Previous page"
        >
          <ChevronLeft size={24} strokeWidth={1.6} />
        </button>

        <div className="flipbook-viewport">
          <div
            className="flipbook-zoom-canvas"
            style={{
              width: `${bookCanvasWidth}px`,
              height: `${bookMetrics.pageHeight}px`,
            }}
          >
            <div
              className={`book-cover-backing ${
                isSingleDisplay && !isFlipping ? 'is-single' : 'is-spread'
              } ${isCoverFront && !isFlipping ? 'is-cover-front' : ''} ${
                isCoverBack && !isFlipping ? 'is-cover-back' : ''
              }`}
              style={{
                width: `${bookCanvasWidth}px`,
                height: `${bookMetrics.pageHeight}px`,
                transform: coverCenterOffsetX
                  ? `translateX(${Math.round(coverCenterOffsetX)}px)`
                  : undefined,
                transformOrigin: 'top left',
              }}
            >
              {!isSingleDisplay && !isFlipping && (
                <>
                  <span className="book-edge-stack book-edge-stack--left" aria-hidden="true" />
                  <span className="book-edge-stack book-edge-stack--right" aria-hidden="true" />
                  <span className="book-center-spine" aria-hidden="true" />
                </>
              )}

              <div ref={stageRef} className="flipbook-stage" />
            </div>
          </div>
        </div>

        <button
          type="button"
          className="book-side-arrow book-side-arrow--next"
          onClick={goNext}
          disabled={isAtEnd}
          aria-label="Next page"
        >
          <ChevronRight size={24} strokeWidth={1.6} />
        </button>
      </div>

      {/* Mobile-only subtle side arrows below the book */}
      <div className="flipbook-mobile-arrows">
        <button
          type="button"
          className="book-side-arrow book-side-arrow--mobile"
          onClick={goPrev}
          disabled={isAtStart}
          aria-label="Previous page"
        >
          <ChevronLeft size={22} strokeWidth={1.6} />
        </button>
        <button
          type="button"
          className="book-side-arrow book-side-arrow--mobile"
          onClick={goNext}
          disabled={isAtEnd}
          aria-label="Next page"
        >
          <ChevronRight size={22} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
