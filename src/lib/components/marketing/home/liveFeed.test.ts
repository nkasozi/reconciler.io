import { describe, expect, it } from 'vitest';
import { DEMO_FILE_PAIRS } from './demoFilePairs';
import {
	advanceFeed,
	filePairInRound,
	FIRST_FEED_POSITION,
	listFeedRows,
	tallyFeed,
	VISIBLE_ROW_COUNT
} from './liveFeed';

const [{ rows: BANK_ROWS }] = DEMO_FILE_PAIRS;

describe('listFeedRows', () => {
	it('fills every place at the start, with nothing leaving', () => {
		const rows = listFeedRows(BANK_ROWS, FIRST_FEED_POSITION.newestRowNumber);

		expect(rows.map((row) => row.place)).toEqual([0, 1, 2, 3, 4]);
	});

	it('moves every row up one place when the next one arrives', () => {
		const rows = listFeedRows(BANK_ROWS, VISIBLE_ROW_COUNT);

		expect(rows[0]).toMatchObject({ rowNumber: 0, place: -1 });
		expect(rows.at(-1)).toMatchObject({ rowNumber: VISIBLE_ROW_COUNT, place: 4 });
	});
});

describe('advanceFeed', () => {
	it('brings the next row of the same files', () => {
		expect(advanceFeed(FIRST_FEED_POSITION)).toEqual({
			roundNumber: 0,
			newestRowNumber: VISIBLE_ROW_COUNT
		});
	});

	it('moves on to new files after the last row', () => {
		const lastPosition = { roundNumber: 0, newestRowNumber: BANK_ROWS.length - 1 };

		expect(advanceFeed(lastPosition)).toEqual({ ...FIRST_FEED_POSITION, roundNumber: 1 });
	});

	it('starts again with the first files after the last ones', () => {
		expect(filePairInRound(DEMO_FILE_PAIRS.length)).toBe(DEMO_FILE_PAIRS[0]);
	});
});

describe('tallyFeed', () => {
	it('counts the rows shown so far', () => {
		expect(tallyFeed(BANK_ROWS, 4)).toEqual({ checked: 5, agreed: 3, toLookAt: 2 });
	});
});
