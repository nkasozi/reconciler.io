import { describe, expect, it } from 'vitest';
import { countPages } from './resultPaging';
import { buildEmptyCells, countTableColumns, isReassuringReason } from './resultTableStyles';

describe('result table helpers', () => {
	it('counts pages of fifty rows, with one page even when there are no rows', () => {
		expect([0, 50, 51].map(countPages)).toEqual([1, 1, 2]);
	});

	it('spans the status and both row numbers as well as the columns', () => {
		expect(countTableColumns(4, 2)).toBe(9);
	});

	it('fills a missing side with plain cells', () => {
		expect(buildEmptyCells(2)).toEqual([
			{ cellText: '', cellState: 'plain', explanation: '' },
			{ cellText: '', cellState: 'plain', explanation: '' }
		]);
	});

	it('tells good news from problems', () => {
		expect(isReassuringReason('Paired by Reference')).toBe(true);
		expect(isReassuringReason('Amount agrees')).toBe(true);
		expect(isReassuringReason('Amount is off by 5')).toBe(false);
	});
});
