import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { useCallback, useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import { DialogTitle } from "@/components/ui/dialog";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

type ConvocationPdfDialogBodyProps = {
  url: string;
  title: string;
};

export function ConvocationPdfDialogBody({
  url,
  title,
}: ConvocationPdfDialogBodyProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageWidth, setPageWidth] = useState(() =>
    typeof window !== "undefined"
      ? Math.max(240, Math.floor(window.innerWidth * 0.8 - 32))
      : 600,
  );
  const [error, setError] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setPageWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onLoadSuccess = useCallback((doc: { numPages: number }) => {
    setNumPages(doc.numPages);
    setError(null);
  }, []);

  const onLoadError = useCallback((err: Error) => {
    setError(err.message || "Could not load PDF");
    setNumPages(null);
  }, []);

  const onSourceError = useCallback((err: Error) => {
    setError(err.message || "Could not load PDF");
    setNumPages(null);
  }, []);

  return (
    <>
      <DialogTitle className="shrink-0 px-2 pb-2 text-base font-semibold text-foreground">
        {title}
      </DialogTitle>
      <div
        ref={wrapRef}
        className="speeches-pdf-react-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch]"
      >
        {error ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            <p className="mb-3">{error}</p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-lg bg-brand-orange px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
            >
              Open PDF in browser
            </a>
          </div>
        ) : (
          <Document
            key={url}
            className="flex flex-col items-center gap-3 pb-2"
            file={url}
            loading={
              <div className="flex justify-center py-12 text-sm text-muted-foreground">
                Loading PDF…
              </div>
            }
            onLoadError={onLoadError}
            onLoadSuccess={onLoadSuccess}
            onSourceError={onSourceError}
          >
            {numPages != null &&
              Array.from({ length: numPages }, (_, i) => {
                const pageNumber = i + 1;
                return (
                  <Page
                    key={`${url}-page-${pageNumber}`}
                    pageNumber={pageNumber}
                    width={pageWidth}
                    renderAnnotationLayer={false}
                    renderTextLayer={false}
                    className="max-w-full rounded-md border border-border bg-white shadow-sm"
                  />
                );
              })}
          </Document>
        )}
      </div>
    </>
  );
}
