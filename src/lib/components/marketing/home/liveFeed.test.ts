import { describe, expect, it } from 'vitest';
import { DEMO_ROWS } from './demoRows';
import { listFeedRows, tallyFeed, VISIBLE_ROW_COUNT } from './liveFeed';

describe('listFeedRows', () => {
	it('fills every place at the start, with nothing leaving', () => {
		const rows = listFeedRows(VISIBLE_ROW_COUNT - 1);

		expect(rows.map((row) => row.place)).toEqual([0, 1, 2, 3, 4]);
	});

	it('moves every row up one place when the next one arrives', () => {
		const rows = listFeedRows(VISIBLE_ROW_COUNT);

		expect(rows[0]).toMatchObject({ rowNumber: 0, place: -1 });
		expect(rows.at(-1)).toMatchObject({ rowNumber: VISIBLE_ROW_COUNT, place: 4 });
	});

	it('starts the rows again after the last one', () => {
		const newestRow = listFeedRows(DEMO_ROWS.length).at(-1);

		expect(newestRow?.reference).toBe(DEMO_ROWS[0].reference);
	});
});

describe('tallyFeed', () => {
	it('counts the rows shown so far', () => {
		expect(tallyFeed(4)).toEqual({ checked: 5, agreed: 3, toLookAt: 2 });
	});

	it('keeps counting past the end of the list', () => {
		expect(tallyFeed(DEMO_ROWS.length + 4)).toEqual({ checked: 14, agreed: 9, toLookAt: 5 });
	});
});
