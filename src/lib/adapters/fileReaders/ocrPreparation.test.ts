import { describe, expect, it } from 'vitest';
import { readPageWords, type OcrWord } from './ocrTextExtractor';
import { splitTextItemIntoWords } from './pdfTextExtractor';
import { chooseScaleFactor } from './photoPreparation';
import { rejectAfterTimeout } from './workTimeout';

describe('sizing a photo for the text reader', () => {
	it('shrinks a photo whose longest side is too long', () => {
		expect(chooseScaleFactor(6400, 4800)).toBe(0.5);
	});

	it('enlarges a narrow photo', () => {
		expect(chooseScaleFactor(800, 800)).toBe(2);
	});

	it('never enlarges past the longest side allowed', () => {
		expect(chooseScaleFactor(800, 2000)).toBe(1.6);
	});

	it('leaves a photo of a good size alone', () => {
		expect(chooseScaleFactor(2000, 1500)).toBe(1);
	});
});

describe('collecting the words the text reader found', () => {
	it('drops blank words and words it was unsure about', () => {
		const buildWord = (text: string, confidence: number): OcrWord => ({
			text,
			confidence,
			bbox: { x0: 1, y0: 2, x1: 3, y1: 4 }
		});
		const words = [buildWord('Rent', 90), buildWord('smudge', 24), buildWord(' ', 99)];

		expect(readPageWords([{ paragraphs: [{ lines: [{ words }] }] }, {}], 7)).toEqual([
			{
				text: 'Rent',
				left: 1,
				right: 3,
				top: 2,
				bottom: 4,
				pageNumber: 7
			}
		]);
	});
});

describe('splitting a PDF text item', () => {
	const textItem = {
		str: 'Rent paid  500',
		transform: [10, 0, 0, 10, 100, 700],
		width: 140,
		height: 10
	};

	it('separates pieces at wide gaps and measures from the top of the page', () => {
		expect(splitTextItemIntoWords(textItem, 800, 2)).toEqual([
			{
				text: 'Rent paid',
				left: 100,
				right: 190,
				top: 90,
				bottom: 100,
				pageNumber: 2
			},
			{
				text: '500',
				left: 210,
				right: 240,
				top: 90,
				bottom: 100,
				pageNumber: 2
			}
		]);
	});

	it('gives nothing for blank text', () => {
		expect(splitTextItemIntoWords({ ...textItem, str: '   ' }, 800, 2)).toEqual([]);
	});
});

describe('giving up on work that takes too long', () => {
	it('passes finished work through', async () => {
		const pendingWork = rejectAfterTimeout(Promise.resolve('done'), {
			timeoutInMilliseconds: 1000,
			timeoutMessage: 'too slow',
			onTimeout: () => undefined
		});
		await expect(pendingWork).resolves.toBe('done');
	});

	it('cancels the work and explains why', async () => {
		let wasCancelled = false;
		const pendingWork = rejectAfterTimeout(new Promise(() => undefined), {
			timeoutInMilliseconds: 1,
			timeoutMessage: 'too slow',
			onTimeout: () => (wasCancelled = true)
		});
		await expect(pendingWork).rejects.toThrow('too slow');
		expect(wasCancelled).toBe(true);
	});
});
