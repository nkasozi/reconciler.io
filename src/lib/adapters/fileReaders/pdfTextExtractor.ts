import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type { ProgressReporter } from '$lib/ports/tableFileReader';
import type { PositionedWord } from './positionedWord';

// A page with less text than this is treated as a scan, whatever stray characters it carries.
const MINIMUM_CHARACTERS_FOR_A_REAL_TEXT_LAYER = 20;
const FALLBACK_FONT_HEIGHT = 10;

// Two or more spaces inside one text item separate two table cells; a single space does not.
const TEXT_BETWEEN_WIDE_GAPS_PATTERN = /\S+(?: \S+)*/g;

const PDFJS_ASSETS_PATH = '/pdfjs';

export type PdfTextItem = { str: string; transform: number[]; width: number; height: number };

export async function loadPdfDocument(fileBytes: ArrayBuffer): Promise<PDFDocumentProxy> {
	const pdfjs = await import('pdfjs-dist');
	const { default: pdfWorkerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
	pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

	// pdf.js fetches image decoders, colour profiles and fonts at run time instead of bundling
	// them. scripts/copyPdfjsAssets.mjs puts them in static/pdfjs, and the slashes are required.
	const pdfDocument = await pdfjs.getDocument({
		data: new Uint8Array(fileBytes),
		wasmUrl: `${PDFJS_ASSETS_PATH}/wasm/`,
		iccUrl: `${PDFJS_ASSETS_PATH}/iccs/`,
		cMapUrl: `${PDFJS_ASSETS_PATH}/cmaps/`,
		cMapPacked: true,
		standardFontDataUrl: `${PDFJS_ASSETS_PATH}/standard_fonts/`
	}).promise;

	console.log(`[pdfTextExtractor] Opened PDF with ${pdfDocument.numPages} pages`);
	return pdfDocument;
}

export async function extractWordsFromPdfTextLayer(
	pdfDocument: PDFDocumentProxy,
	reportProgress: ProgressReporter
): Promise<{ words: PositionedWord[]; pageNumbersWithoutText: number[] }> {
	const words: PositionedWord[] = [];
	const pageNumbersWithoutText: number[] = [];

	for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
		reportProgress(`Reading text on page ${pageNumber} of ${pdfDocument.numPages}`);
		const pdfPage = await pdfDocument.getPage(pageNumber);
		const pageWords = await extractWordsFromPage(pdfPage, pageNumber);

		if (hasRealTextLayer(pageWords)) words.push(...pageWords);
		else pageNumbersWithoutText.push(pageNumber);
	}

	console.log(
		`[pdfTextExtractor] Text layer gave ${words.length} words; pages needing OCR: ${pageNumbersWithoutText.join(', ') || 'none'}`
	);
	return { words, pageNumbersWithoutText };
}

function hasRealTextLayer(pageWords: PositionedWord[]): boolean {
	const characterCount = pageWords.reduce((total, word) => total + word.text.length, 0);
	return characterCount >= MINIMUM_CHARACTERS_FOR_A_REAL_TEXT_LAYER;
}

async function extractWordsFromPage(
	pdfPage: PDFPageProxy,
	pageNumber: number
): Promise<PositionedWord[]> {
	const pageHeight = pdfPage.getViewport({ scale: 1 }).height;
	const textContent = await pdfPage.getTextContent();
	return textContent.items
		.filter((contentItem) => 'str' in contentItem)
		.flatMap((textItem) => splitTextItemIntoWords(textItem, pageHeight, pageNumber));
}

/** PDF coordinates start at the bottom of the page, so positions are flipped to start at the top. */
export function splitTextItemIntoWords(
	textItem: PdfTextItem,
	pageHeight: number,
	pageNumber: number
): PositionedWord[] {
	const [, , verticalSkew, verticalScale, itemLeft, baselineFromBottom] = textItem.transform;
	const fontHeight =
		textItem.height || Math.hypot(verticalSkew, verticalScale) || FALLBACK_FONT_HEIGHT;
	const baselineFromTop = pageHeight - baselineFromBottom;
	const characterWidth = textItem.width / Math.max(1, textItem.str.length);

	return [...textItem.str.matchAll(TEXT_BETWEEN_WIDE_GAPS_PATTERN)].map((pieceMatch) => {
		const pieceText = pieceMatch[0];
		const pieceLeft = itemLeft + pieceMatch.index * characterWidth;
		return {
			text: pieceText,
			left: pieceLeft,
			right: pieceLeft + pieceText.length * characterWidth,
			top: baselineFromTop - fontHeight,
			bottom: baselineFromTop,
			pageNumber
		};
	});
}
