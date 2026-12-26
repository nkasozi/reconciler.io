import type { ProgressReporter } from '$lib/ports/tableFileReader';
import type { PositionedWord } from './positionedWord';

const MINIMUM_WORD_CONFIDENCE_PERCENT = 25;

// Tesseract's own number for its neural network engine.
const LSTM_ENGINE_MODE = 1;

export type OcrWord = {
	text: string;
	confidence: number;
	bbox: { x0: number; y0: number; x1: number; y1: number };
};
type OcrBlock = { paragraphs?: { lines?: { words?: OcrWord[] }[] }[] };
type OcrProgressMessage = { status: string; progress: number };

/** Reads the canvases in order. `pageNumbers` gives the document page each canvas came from. */
export async function recognizeWordsWithOcr(
	pageCanvases: HTMLCanvasElement[],
	pageNumbers: number[],
	reportProgress: ProgressReporter
): Promise<PositionedWord[]> {
	const { createWorker } = await import('tesseract.js');
	let currentPagePosition = 0;

	const reportPageProgress = (ocrMessage: OcrProgressMessage): void => {
		if (ocrMessage.status !== 'recognizing text') return;
		reportProgress(
			`Reading page ${currentPagePosition + 1} of ${pageCanvases.length} — ${Math.round(ocrMessage.progress * 100)}%`
		);
	};

	reportProgress('Loading the text reader (first time only, about 10 MB)');
	const ocrWorker = await createWorker('eng', LSTM_ENGINE_MODE, { logger: reportPageProgress });

	try {
		await ocrWorker.setParameters({ preserve_interword_spaces: '1' });

		const recognizedWords: PositionedWord[] = [];
		for (const [pagePosition, pageCanvas] of pageCanvases.entries()) {
			currentPagePosition = pagePosition;
			const { data } = await ocrWorker.recognize(pageCanvas, {}, { blocks: true });
			const pageBlocks = (data.blocks ?? []) as OcrBlock[];
			recognizedWords.push(...readPageWords(pageBlocks, pageNumbers[pagePosition]));
		}

		console.log(`[ocrTextExtractor] OCR recognised ${recognizedWords.length} words`);
		return recognizedWords;
	} finally {
		await ocrWorker.terminate();
	}
}

export function readPageWords(pageBlocks: OcrBlock[], pageNumber: number): PositionedWord[] {
	return pageBlocks
		.flatMap((block) => block.paragraphs ?? [])
		.flatMap((paragraph) => paragraph.lines ?? [])
		.flatMap((line) => line.words ?? [])
		.filter(isReadableWord)
		.map((ocrWord) => toPositionedWord(ocrWord, pageNumber));
}

function isReadableWord(ocrWord: OcrWord): boolean {
	return ocrWord.confidence >= MINIMUM_WORD_CONFIDENCE_PERCENT && ocrWord.text.trim() !== '';
}

function toPositionedWord(ocrWord: OcrWord, pageNumber: number): PositionedWord {
	return {
		text: ocrWord.text,
		left: ocrWord.bbox.x0,
		right: ocrWord.bbox.x1,
		top: ocrWord.bbox.y0,
		bottom: ocrWord.bbox.y1,
		pageNumber
	};
}
