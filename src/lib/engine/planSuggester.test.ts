import { describe, expect, it } from 'vitest';
import { buildTable } from './engineTestHelpers';
import { suggestMatchPlan } from './planSuggester';
import type { FieldRule } from './types';

function listRuleIds(rules: FieldRule[]): string[] {
	return rules.map((rule) => rule.ruleId);
}

describe('suggesting how to match two files', () => {
	it('pairs by reference and picks the two date columns that move together', () => {
		const leftTable = buildTable(
			['Ref', 'Due Date', 'Invoice Date', 'Amount'],
			[
				['INV-1', '10/04/2024', '01/03/2024', '100'],
				['INV-2', '20/04/2024', '02/03/2024', '200'],
				['INV-3', '30/04/2024', '03/03/2024', '300']
			]
		);
		const rightTable = buildTable(
			['Reference', 'Date', 'Amount'],
			[
				['inv 1', '02/03/2024', '100'],
				['inv 2', '03/03/2024', '200'],
				['inv 3', '04/03/2024', '300']
			]
		);
		const { plan, confidenceLevel, keyOverlapPercent } = suggestMatchPlan(leftTable, rightTable);

		expect(listRuleIds(plan.keyRules)).toEqual(['key-1']);
		expect(plan.compareRules.find((rule) => rule.ruleId === 'date')).toMatchObject({
			leftSource: { sourceKind: 'column', columnIndex: 2 },
			dateToleranceDays: 1
		});
		expect(keyOverlapPercent).toBe(100);
		expect(confidenceLevel).toBe('high');
	});

	it('drops a same-name column whose values do not correspond', () => {
		const leftTable = buildTable(
			['Ref', 'Status'],
			[
				['A1', 'Open'],
				['A2', 'Closed'],
				['A3', 'Open']
			]
		);
		const rightTable = buildTable(
			['Ref', 'Status'],
			[
				['A1', 'Paid'],
				['A2', 'Pending'],
				['A3', 'Declined']
			]
		);

		expect(suggestMatchPlan(leftTable, rightTable).plan.compareRules).toEqual([]);
	});

	it('pairs by date alone when every row has its own date and no reference is shared', () => {
		const leftTable = buildTable(
			['Date', 'Amount'],
			[
				['01/03/2024', '10'],
				['02/03/2024', '20']
			]
		);
		const rightTable = buildTable(
			['Date', 'Amount'],
			[
				['01/03/2024', '10'],
				['02/03/2024', '25']
			]
		);
		const { plan } = suggestMatchPlan(leftTable, rightTable);

		expect(listRuleIds(plan.keyRules)).toEqual(['date']);
		expect(listRuleIds(plan.compareRules)).toEqual(['amount']);
	});

	it('pairs by amount and date when dates repeat, noticing flipped signs', () => {
		const leftTable = buildTable(
			['Date', 'Amount'],
			[
				['01/03/2024', '10'],
				['01/03/2024', '20']
			]
		);
		const rightTable = buildTable(
			['Date', 'Amount'],
			[
				['01/03/2024', '-10'],
				['01/03/2024', '-20']
			]
		);
		const { plan } = suggestMatchPlan(leftTable, rightTable);

		expect(listRuleIds(plan.keyRules)).toEqual(['amount', 'date']);
		expect(plan.keyRules[0].amountSignMode).toBe('opposite_sign');
		expect(plan.fallbackMatching).toEqual({
			isEnabled: true,
			amountRuleId: 'amount',
			dateRuleId: 'date',
			dateWindowDays: 3
		});
	});
});
