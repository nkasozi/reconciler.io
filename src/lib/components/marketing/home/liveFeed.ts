import { DEMO_ROWS, type DemoRow } from './demoRows';

export const VISIBLE_ROW_COUNT = 5;

export type FeedRow = DemoRow & {
	rowNumber: number;
	/** 0 is the top place. -1 is the row on its way out. */
	place: number;
};

export type FeedTally = { checked: number; agreed: number; toLookAt: number };

function demoRowAt(rowNumber: number): DemoRow {
	return DEMO_ROWS[rowNumber % DEMO_ROWS.length];
}

/** The rows on show once newestRowNumber has arrived, plus the one leaving at the top. */
export function listFeedRows(newestRowNumber: number): FeedRow[] {
	const leavingRowNumber = newestRowNumber - VISIBLE_ROW_COUNT;

	return Array.from({ length: VISIBLE_ROW_COUNT + 1 }, (_, position) => ({
		rowNumber: leavingRowNumber + position,
		place: position - 1
	}))
		.filter(({ rowNumber }) => rowNumber >= 0)
		.map((feedPlace) => ({ ...demoRowAt(feedPlace.rowNumber), ...feedPlace }));
}

/** Counts every row up to newestRowNumber without walking through all of them. */
export function tallyFeed(newestRowNumber: number): FeedTally {
	const checked = newestRowNumber + 1;
	const finishedRounds = Math.floor(checked / DEMO_ROWS.length);
	const rowsInThisRound = DEMO_ROWS.slice(0, checked % DEMO_ROWS.length);
	const agreed = finishedRounds * countAgreeing(DEMO_ROWS) + countAgreeing(rowsInThisRound);

	return {
		checked,
		agreed,
		toLookAt: checked - agreed
	};
}

function countAgreeing(rows: DemoRow[]): number {
	return rows.filter((row) => row.verdict === 'agrees').length;
}
