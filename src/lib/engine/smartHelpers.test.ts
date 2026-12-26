import { describe, expect, it } from 'vitest';
import { groupLookAlikeTables } from './autoArrange';
import { rewriteDatesForDateOrder } from './dateAlignment';
import { scoreColumnPartners } from './columnPartnerScores';
import { runReconciliation } from './matchEngine';
import { buildTable, column } from './engineTestHelpers';
import { areDigitsRearranged, chooseFriendlyTolerance } from './insights/amountInsights';
import { applyInsightToPlan, findMatchInsights } from './matchInsights';
import type { InsightContext, MatchInsight } from './insights/insightTypes';
import { buildRule } from './planning/fieldRules';
import type { DataTable, MatchPlan } from './types';

function requireInsight(
	insights: MatchInsight[],
	insightKind: MatchInsight['insightKind']
): MatchInsight {
	const insight = insights.find((candidate) => candidate.insightKind === insightKind);
	if (!insight) throw new Error(`Expected an insight of kind ${insightKind}`);
	return insight;
}

function buildInsightContext(leftRows: string[][], rightRows: string[][]): InsightContext {
	const leftTable = buildTable(['Ref', 'Amount', 'Date'], leftRows);
	const rightTable = buildTable(['Ref', 'Amount', 'Date'], rightRows);
	const plan: MatchPlan = {
		keyRules: [buildRule('key-1', 'reference', column(0), column(0))],
		compareRules: [
			buildRule('amount', 'amount', column(1), column(1)),
			buildRule('date', 'date', column(2), column(2))
		],
		fallbackMatching: { isEnabled: false, amountRuleId: null, dateRuleId: null, dateWindowDays: 3 }
	};
	return { leftTable, rightTable, plan, outcome: runReconciliation(leftTable, rightTable, plan) };
}

describe('insights offered after a match', () => {
	it('offers to allow rounding differences, and applying it makes those rows agree', () => {
		const context = buildInsightContext(
			[
				['A1', '96000', '01/03/2024'],
				['A2', '500', '01/03/2024']
			],
			[
				['A1', '95999.50', '01/03/2024'],
				['A2', '900', '01/03/2024']
			]
		);
		const roundingInsight = requireInsight(findMatchInsights(context), 'amounts_nearly_agree');
		expect(roundingInsight).toMatchObject({ affectedRowCount: 1, suggestedTolerance: 0.5 });
		const forgivingPlan = applyInsightToPlan(context.plan, roundingInsight);
		expect(
			runReconciliation(context.leftTable, context.rightTable, forgivingPlan).summary.matchedCount
		).toBe(1);
	});

	it('spots swapped digits', () => {
		const insights = findMatchInsights(
			buildInsightContext([['A1', '640000', '01/03/2024']], [['A1', '604000', '01/03/2024']])
		);
		expect(insights).toContainEqual({
			insightKind: 'digits_look_swapped',
			affectedRowCount: 1,
			leftAmount: 640000,
			rightAmount: 604000
		});
		expect(areDigitsRearranged(100, 100)).toBe(false);
		expect(areDigitsRearranged(120, 130)).toBe(false);
	});

	it('offers to allow small date gaps', () => {
		expect(
			findMatchInsights(
				buildInsightContext([['A1', '10', '01/03/2024']], [['A1', '10', '05/03/2024']])
			)
		).toContainEqual({
			insightKind: 'dates_nearly_agree',
			ruleId: 'date',
			affectedRowCount: 1,
			suggestedToleranceDays: 4
		});
	});

	it('finds leftovers with equal amounts and pairs them when accepted', () => {
		const context = buildInsightContext([['A1', '77', '01/03/2024']], [['ZZ', '77', '11/03/2024']]);
		const leftoverInsight = requireInsight(findMatchInsights(context), 'leftovers_share_amounts');
		expect(leftoverInsight).toMatchObject({ affectedRowCount: 1, suggestedWindowDays: 10 });
		expect(
			runReconciliation(
				context.leftTable,
				context.rightTable,
				applyInsightToPlan(context.plan, leftoverInsight)
			).summary.matchedByFallbackCount
		).toBe(1);
	});

	it('rounds tolerances up to friendly numbers', () => {
		expect([0.003, 0.4, 3, 7000].map(chooseFriendlyTolerance)).toEqual([0.01, 0.5, 5, 7000]);
	});
});

describe('scoring possible column partners', () => {
	const ledger = buildTable(
		['Num', 'Date', 'Amount'],
		[
			['INV-1', '01/03/2024', '1,000.00'],
			['INV-2', '02/03/2024', '-50']
		]
	);
	const bank = buildTable(
		['Reference', 'Posted', 'Paid'],
		[
			['inv 1', '2024-03-01', '1000'],
			['OTHER', '2024-03-02', '50']
		]
	);

	it('scores the true partner highest for references, dates and amounts', () => {
		const targets = [column(0), column(1), column(2)];
		expect(scoreColumnPartners(ledger, bank, column(0), targets)).toEqual([50, 0, 0]);
		expect(scoreColumnPartners(ledger, bank, column(1), targets)).toEqual([0, 100, 0]);
		expect(scoreColumnPartners(ledger, bank, column(2), targets)).toEqual([0, 0, 100]);
	});
});

describe('arranging dropped files', () => {
	const sales = { tableId: 'sales', columnNames: ['Receipt', 'Ref', 'Total'] };
	const mtn = { tableId: 'mtn', columnNames: ['Transaction ID', 'Amount'] };
	const airtel = { tableId: 'airtel', columnNames: ['transaction id', 'Amount'] };

	it('combines files with the same columns onto one side', () => {
		expect(groupLookAlikeTables([sales, mtn, airtel])).toEqual([['sales'], ['mtn', 'airtel']]);
	});

	it('keeps files apart when they all have the same columns', () => {
		expect(groupLookAlikeTables([mtn, airtel])).toEqual([['mtn'], ['airtel']]);
	});
});

describe('mixing files with different date styles', () => {
	it('rewrites dates so both styles read the same, and leaves other cells alone', () => {
		const monthFirstTable: DataTable = {
			...buildTable(
				['Date', 'Ref'],
				[
					['03/18/2024', 'A1'],
					['', '03/04/2024']
				]
			),
			dateOrder: 'month_first'
		};
		expect(rewriteDatesForDateOrder(monthFirstTable, 'day_first').rows).toEqual([
			['2024-03-18', 'A1'],
			['', '03/04/2024']
		]);
		expect(rewriteDatesForDateOrder(monthFirstTable, 'month_first')).toBe(monthFirstTable);
	});
});
