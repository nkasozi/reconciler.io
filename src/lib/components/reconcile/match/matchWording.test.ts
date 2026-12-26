import { describe, expect, it } from 'vitest';
import type { MatchInsight } from '$lib/engine/insights/insightTypes';
import type { FieldRule } from '$lib/engine/types';
import type { CategoryCounts, TableOverview } from '$lib/ports/matchingEngine';
import type { LinkView } from '../linker/linkerModel';
import { buildInsightKey, wordInsight } from './insightWording';
import { describeLinkBriefly, describeMatchHeadline } from './matchWording';

const labels = { leftLabel: 'Ledger', rightLabel: 'Bank' };

function buildCounts(changes: Partial<CategoryCounts>): CategoryCounts {
	return {
		matched: 0,
		needs_review: 0,
		only_left: 0,
		only_right: 0,
		...changes
	};
}

describe('the headline above a match', () => {
	it('asks for help until the match has run', () => {
		expect(describeMatchHeadline(null, labels)).toBe('Help us match Ledger with Bank');
	});

	it('says when nothing at all was paired', () => {
		expect(describeMatchHeadline(buildCounts({ only_left: 3 }), labels)).toBe(
			'Nothing in Ledger was found in Bank'
		);
	});

	it('celebrates a clean match, and counts the problems otherwise', () => {
		expect(describeMatchHeadline(buildCounts({ matched: 4 }), labels)).toBe('Everything matches');
		expect(describeMatchHeadline(buildCounts({ matched: 4, only_right: 1 }), labels)).toBe(
			'1 thing to look at'
		);
		expect(describeMatchHeadline(buildCounts({ matched: 4, needs_review: 2 }), labels)).toBe(
			'2 things to look at'
		);
	});
});

describe('describing a link in a sentence', () => {
	const leftOverview = buildOverview(['Amount', 'Date']);
	const rightOverview = buildOverview(['Amount', 'Posted']);

	function buildOverview(columnNames: string[]): TableOverview {
		return {
			columnNames,
			columnRoles: ['amount', 'date']
		} as unknown as TableOverview;
	}

	function buildLink(columnIndex: number, changes: Partial<LinkView>): LinkView {
		return {
			ruleId: 'r1',
			role: 'check',
			leftValue: `column:${columnIndex}`,
			rightValue: `column:${columnIndex}`,
			rule: {} as FieldRule,
			...changes
		};
	}

	it('adds the tolerance of checks, but never of pairing links', () => {
		const rule = { fieldKind: 'amount', amountTolerance: 5 } as FieldRule;

		expect(describeLinkBriefly(buildLink(0, { rule }), leftOverview, rightOverview)).toBe(
			'Amount ±5'
		);
		expect(
			describeLinkBriefly(buildLink(0, { rule, role: 'pair' }), leftOverview, rightOverview)
		).toBe('Amount');
	});

	it('names both columns when they differ', () => {
		const rule = { fieldKind: 'date', dateToleranceDays: 2 } as FieldRule;

		expect(describeLinkBriefly(buildLink(1, { rule }), leftOverview, rightOverview)).toBe(
			'Date ⇄ Posted ±2d'
		);
	});
});

describe('wording insights', () => {
	it('uses the singular for one row and one day', () => {
		const insight: MatchInsight = {
			insightKind: 'dates_nearly_agree',
			ruleId: 'r1',
			affectedRowCount: 1,
			suggestedToleranceDays: 1
		};

		expect(wordInsight(insight)).toEqual({
			insightText: '1 row differs by a few days.',
			actionLabel: 'Allow 1 day',
			opensReview: false
		});
		expect(buildInsightKey(insight)).toBe('dates_nearly_agree-r1');
	});

	it('words rounding differences and shared leftover amounts', () => {
		const roundingWording = wordInsight({
			insightKind: 'amounts_nearly_agree',
			ruleId: 'r1',
			affectedRowCount: 3,
			suggestedTolerance: 0.5
		});
		const leftoverWording = wordInsight({
			insightKind: 'leftovers_share_amounts',
			affectedRowCount: 2,
			suggestedWindowDays: 4
		});

		expect(roundingWording.insightText).toBe('3 rows are only out by rounding.');
		expect(roundingWording.actionLabel).toBe('Allow ±0.50');
		expect(leftoverWording.insightText).toBe(
			'2 rows left over on both sides have the same amount, up to 4 days apart.'
		);
	});

	it('sends swapped digits to review instead of changing the plan', () => {
		const insight: MatchInsight = {
			insightKind: 'digits_look_swapped',
			affectedRowCount: 1,
			leftAmount: 540,
			rightAmount: 450
		};

		expect(wordInsight(insight)).toEqual({
			insightText: '1 row may have swapped digits: 540.00 against 450.00.',
			actionLabel: 'Show me',
			opensReview: true
		});
		expect(buildInsightKey(insight)).toBe('digits_look_swapped-');
	});
});
