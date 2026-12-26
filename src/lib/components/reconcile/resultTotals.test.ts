import { describe, expect, it } from 'vitest';
import { computeMatchedPercent, countAllResults } from './resultTotals';

const emptyCounts = {
	matched: 0,
	needs_review: 0,
	only_left: 0,
	only_right: 0
};

describe('result totals', () => {
	it('adds up every pile', () => {
		const categoryCounts = {
			matched: 1,
			needs_review: 2,
			only_left: 3,
			only_right: 4
		};

		expect(countAllResults(categoryCounts)).toBe(10);
	});

	it('never rounds up to 100% while something is still unmatched', () => {
		expect(computeMatchedPercent({ ...emptyCounts, matched: 999, only_left: 1 })).toBe(99);
		expect(computeMatchedPercent({ ...emptyCounts, matched: 5 })).toBe(100);
	});

	it('reports 0% when there are no rows', () => {
		expect(computeMatchedPercent(emptyCounts)).toBe(0);
	});
});
