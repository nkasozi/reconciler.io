import { describe, expect, it } from 'vitest';
import type { ResultFieldLine, ResultItem } from '$lib/engine/results/resultItems';
import { buildPileTitles, chooseFirstInterestingCategory } from './reconcileSession';
import { describeRowNumber, describeVerdict, shouldShowBadge } from './resultCardWording';
import { buildReviewKey, countPages, countReviewed } from './resultReview';

function buildFieldLine(changes: Partial<ResultFieldLine>): ResultFieldLine {
	return {
		fieldLabel: 'Amount',
		leftValue: '100',
		rightValue: '100',
		isMatch: true,
		differenceText: '',
		...changes
	};
}

function buildItem(changes: Partial<ResultItem>): ResultItem {
	return {
		itemTitle: 'INV-1',
		badgeText: 'Different amount',
		leftRowNumber: 2,
		rightRowNumber: 5,
		fieldLines: [],
		...changes
	};
}

describe('reviewing results', () => {
	it('keeps the key format that saved reconciliations rely on', () => {
		expect(buildReviewKey('needs_review', buildItem({}))).toBe('needs_review|2|5');
		expect(buildReviewKey('only_left', buildItem({ rightRowNumber: null }))).toBe('only_left|2|');
	});

	it('counts reviewed items in one pile only', () => {
		const reviewedItemKeys = new Set(['only_left|1|', 'only_left|2|', 'needs_review|1|1']);

		expect(countReviewed(reviewedItemKeys, 'only_left')).toBe(2);
	});

	it('always has at least one page', () => {
		expect([0, 25, 26].map((itemCount) => countPages(itemCount, 25))).toEqual([1, 1, 2]);
	});
});

describe('wording a result card', () => {
	it('tells exact agreement from close enough, and names differences', () => {
		expect(describeVerdict(buildFieldLine({}))).toBe('✓ agrees');
		expect(describeVerdict(buildFieldLine({ rightValue: '100.01' }))).toBe('✓ close enough');
		expect(describeVerdict(buildFieldLine({ isMatch: false }))).toBe('Different');
		expect(
			describeVerdict(buildFieldLine({ isMatch: false, differenceText: 'Off by -50.00' }))
		).toBe('Off by -50.00');
	});

	it('hides the badge when the field lines already say what differs', () => {
		expect(shouldShowBadge(buildItem({}))).toBe(false);
		expect(shouldShowBadge(buildItem({ rightRowNumber: null }))).toBe(true);
		expect(shouldShowBadge(buildItem({ badgeText: 'Paired by amount' }))).toBe(true);
	});

	it('leaves the side without a row blank', () => {
		expect(describeRowNumber('Ledger', 2)).toBe('Ledger row 2');
		expect(describeRowNumber('Bank', null)).toBe('');
	});
});

describe('piles', () => {
	it('names piles after the two sides', () => {
		expect(buildPileTitles({ leftLabel: 'Ledger', rightLabel: 'Bank' })).toEqual({
			matched: 'Matched',
			needs_review: 'Needs a look',
			only_left: 'Only in Ledger',
			only_right: 'Only in Bank'
		});
	});

	it('opens on problems first, and on matches when there are none', () => {
		const categoryCounts = {
			matched: 3,
			needs_review: 0,
			only_left: 0,
			only_right: 0
		};

		expect(chooseFirstInterestingCategory({ ...categoryCounts, only_right: 1 })).toBe('only_right');
		expect(chooseFirstInterestingCategory(categoryCounts)).toBe('matched');
	});
});
