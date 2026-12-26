import { DEMO_FILE_PAIRS, type DemoFilePair, type DemoRow } from './demoFilePairs';

export const VISIBLE_ROW_COUNT = 5;

/** How far the demonstration has got: which files are being compared, and their newest row. */
export type FeedPosition = { roundNumber: number; newestRowNumber: number };

export type FeedRow = DemoRow & {
	rowNumber: number;
	/** 0 is the top place. -1 is the row on its way out. */
	place: number;
};

export type FeedTally = { checked: number; agreed: number; toLookAt: number };

export const FIRST_FEED_POSITION: FeedPosition = {
	roundNumber: 0,
	newestRowNumber: VISIBLE_ROW_COUNT - 1
};

export function filePairInRound(roundNumber: number): DemoFilePair {
	return DEMO_FILE_PAIRS[roundNumber % DEMO_FILE_PAIRS.length];
}

/** The next row of the same files, or a fresh pair of files once these have run out. */
export function advanceFeed({ roundNumber, newestRowNumber }: FeedPosition): FeedPosition {
	const lastRowNumber = filePairInRound(roundNumber).rows.length - 1;
	if (newestRowNumber < lastRowNumber) {
		return { roundNumber, newestRowNumber: newestRowNumber + 1 };
	}

	return { ...FIRST_FEED_POSITION, roundNumber: roundNumber + 1 };
}

/** The rows on show once newestRowNumber has arrived, plus the one leaving at the top. */
export function listFeedRows(rows: DemoRow[], newestRowNumber: number): FeedRow[] {
	const topRowNumber = newestRowNumber - VISIBLE_ROW_COUNT + 1;

	return rows
		.map((row, rowNumber) => ({ ...row, rowNumber, place: rowNumber - topRowNumber }))
		.filter(({ place }) => place >= -1 && place < VISIBLE_ROW_COUNT);
}

export function tallyFeed(rows: DemoRow[], newestRowNumber: number): FeedTally {
	const checkedRows = rows.slice(0, newestRowNumber + 1);
	const agreed = checkedRows.filter((row) => row.verdict === 'agrees').length;

	return {
		checked: checkedRows.length,
		agreed,
		toLookAt: checkedRows.length - agreed
	};
}
