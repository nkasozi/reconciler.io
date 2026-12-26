import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type { ProgressReporter } from '$lib/ports/tableFileReader';
import { rejectAfterTimeout } from './workTimeout';

// PDF pages are 72 dots per inch at scale 1, which is too coarse for the text reader.
const OCR_RENDER_SCALE = 2.5;

// A page that never finishes rendering is reported to the person instead of hanging the import.
const PAGE_RENDER_TIMEOUT_IN_MILLISECONDS = 45_000;

export async function renderPdfPagesToCanvases(
	pdfDocument: PDFDocumentProxy,
	pageNumbers: number[],
	reportProgress: ProgressReporter
): Promise<HTMLCanvasElement[]> {
	const renderedCanvases: HTMLCanvasElement[] = [];

	for (const pageNumber of pageNumbers) {
		reportProgress(`Preparing scanned page ${pageNumber} of ${pdfDocument.numPages}`);
		const pdfPage = await pdfDocument.getPage(pageNumber);
		renderedCanvases.push(await renderPageToCanvas(pdfPage, pageNumber));
	}

	return renderedCanvases;
}

async function renderPageToCanvas(
	pdfPage: PDFPageProxy,
	pageNumber: number
): Promise<HTMLCanvasElement> {
	const pageViewport = pdfPage.getViewport({ scale: OCR_RENDER_SCALE });
	const pageCanvas = document.createElement('canvas');
	pageCanvas.width = Math.ceil(pageViewport.width);
	pageCanvas.height = Math.ceil(pageViewport.height);
	const canvasContext = pageCanvas.getContext('2d');
	if (!canvasContext) throw new Error('Your browser could not prepare the scanned page.');

	const renderTask = pdfPage.render({
		canvas: pageCanvas,
		canvasContext,
		viewport: pageViewport
	});
	await rejectAfterTimeout(renderTask.promise, {
		timeoutInMilliseconds: PAGE_RENDER_TIMEOUT_IN_MILLISECONDS,
		timeoutMessage: `Page ${pageNumber} of this PDF could not be prepared for reading.`,
		onTimeout: () => renderTask.cancel()
	});

	return pageCanvas;
}
