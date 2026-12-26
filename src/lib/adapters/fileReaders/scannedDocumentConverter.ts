import type { DocumentPreparer, ProgressReporter } from '$lib/ports/tableFileReader';
import type { PositionedWord } from './positionedWord';

// The PDF, OCR and table modules are imported on first use, because they are large and most
// people only ever add spreadsheets.

type ExtractedWords = { words: PositionedWord[]; usedOcr: boolean };

const SCANNED_DOCUMENT_EXTENSION_PATTERN = /\.(pdf|png|jpe?g|webp|gif|bmp)$/i;
const PDF_EXTENSION_PATTERN = /\.pdf$/i;
const ANY_EXTENSION_PATTERN = /\.[^.]+$/;
const MINIMUM_ROWS_FOR_A_TABLE = 2;

export const browserDocumentPreparer: DocumentPreparer = {
	isScannedDocumentFile,
	prepareFileForReading: async (file, reportProgress) =>
		isScannedDocumentFile(file) ? convertScannedDocumentToCsvFile(file, reportProgress) : file
};

function isScannedDocumentFile(file: File): boolean {
	return (
		SCANNED_DOCUMENT_EXTENSION_PATTERN.test(file.name) ||
		file.type === 'application/pdf' ||
		file.type.startsWith('image/')
	);
}

function isPdfFile(file: File): boolean {
	return file.type === 'application/pdf' || PDF_EXTENSION_PATTERN.test(file.name);
}

async function convertScannedDocumentToCsvFile(
	file: File,
	reportProgress: ProgressReporter
): Promise<File> {
	console.log(`[scannedDocumentConverter] Extracting a table from "${file.name}" in the browser`);
	const extractedWords = isPdfFile(file)
		? await extractWordsFromPdf(file, reportProgress)
		: await extractWordsFromPhoto(file, reportProgress);

	const grid = await buildGrid(extractedWords);
	if (grid.length < MINIMUM_ROWS_FOR_A_TABLE) {
		throw new Error(
			`We couldn't find a table in "${file.name}". If it's a photo, try a sharper, straighter picture — or export the file as Excel or CSV.`
		);
	}

	const { default: Papa } = await import('papaparse');
	console.log(
		`[scannedDocumentConverter] Built ${grid.length} rows from ${extractedWords.words.length} words (OCR: ${extractedWords.usedOcr})`
	);
	return new File([Papa.unparse(grid)], chooseCsvFileName(file), { type: 'text/csv' });
}

function chooseCsvFileName(file: File): string {
	const nameWithoutExtension = file.name.replace(ANY_EXTENSION_PATTERN, '');
	return `${nameWithoutExtension} (from ${isPdfFile(file) ? 'PDF' : 'photo'}).csv`;
}

async function buildGrid({ words, usedOcr }: ExtractedWords): Promise<string[][]> {
	const { buildGridFromPositionedWords } = await import('./positionedTextTable');
	const grid = buildGridFromPositionedWords(words);
	if (!usedOcr) return grid;

	const { fixCommonOcrDigitMistakes } = await import('./ocrDigitCorrection');
	return grid.map((row) => row.map(fixCommonOcrDigitMistakes));
}

async function extractWordsFromPdf(
	file: File,
	reportProgress: ProgressReporter
): Promise<ExtractedWords> {
	const { loadPdfDocument, extractWordsFromPdfTextLayer } = await import('./pdfTextExtractor');
	const pdfDocument = await loadPdfDocument(await file.arrayBuffer());

	try {
		const { words, pageNumbersWithoutText } = await extractWordsFromPdfTextLayer(
			pdfDocument,
			reportProgress
		);
		if (pageNumbersWithoutText.length === 0) return { words, usedOcr: false };

		const { renderPdfPagesToCanvases } = await import('./pdfPageRenderer');
		const { recognizeWordsWithOcr } = await import('./ocrTextExtractor');
		const scannedPageCanvases = await renderPdfPagesToCanvases(
			pdfDocument,
			pageNumbersWithoutText,
			reportProgress
		);
		const recognizedWords = await recognizeWordsWithOcr(
			scannedPageCanvases,
			pageNumbersWithoutText,
			reportProgress
		);
		return { words: [...words, ...recognizedWords], usedOcr: true };
	} finally {
		await pdfDocument.destroy();
	}
}

async function extractWordsFromPhoto(
	file: File,
	reportProgress: ProgressReporter
): Promise<ExtractedWords> {
	const { prepareImageForOcr } = await import('./photoPreparation');
	const { recognizeWordsWithOcr } = await import('./ocrTextExtractor');

	reportProgress('Preparing your photo');
	const photoCanvas = await prepareImageForOcr(file);
	const words = await recognizeWordsWithOcr([photoCanvas], [1], reportProgress);
	return { words, usedOcr: true };
}
