import { describe, expect, it } from 'vitest';
import { buildRule } from '$lib/engine/planning/fieldRules';
import type { ColumnSource, MatchPlan } from '$lib/engine/types';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { addLinkToPlan, changeLinkRole, removeLink } from './linkEditing';
import { listLinks } from './linkerModel';

const LEFT_OVERVIEW: TableOverview = {
	fileName: 'ledger.csv',
	sheetName: null,
	rowCount: 1,
	columnNames: ['Memo', 'Amount', 'Fee'],
	columnRoles: ['description', 'amount', 'amount'],
	previewRows: [],
	skippedRowCount: 0,
	detectedSystemName: null,
	dateOrder: 'day_first'
};

const EMPTY_PLAN: MatchPlan = {
	keyRules: [],
	compareRules: [],
	fallbackMatching: {
		isEnabled: true,
		amountRuleId: null,
		dateRuleId: null,
		dateWindowDays: 3
	}
};

function useColumn(columnIndex: number): ColumnSource {
	return { sourceKind: 'column', columnIndex };
}

function buildPlanWithTwoAmountChecks(): MatchPlan {
	return {
		...EMPTY_PLAN,
		compareRules: [
			buildRule('amount', 'amount', useColumn(1), useColumn(1)),
			buildRule('fee', 'amount', useColumn(2), useColumn(2))
		],
		fallbackMatching: { ...EMPTY_PLAN.fallbackMatching, amountRuleId: 'amount' }
	};
}

describe('adding a link', () => {
	it('makes the first link a pairing link that compares text as a reference', () => {
		const { updatedPlan, ruleId } = addLinkToPlan(
			EMPTY_PLAN,
			'column:0',
			'column:4',
			LEFT_OVERVIEW
		);
		expect(listLinks(updatedPlan)).toMatchObject([
			{ ruleId, role: 'pair', leftValue: 'column:0', rightValue: 'column:4' }
		]);
		expect(updatedPlan.keyRules[0].fieldKind).toBe('reference');
	});

	it('makes later links checks, and uses an amount for pairing leftovers', () => {
		const { updatedPlan: firstPlan } = addLinkToPlan(
			EMPTY_PLAN,
			'column:0',
			'column:0',
			LEFT_OVERVIEW
		);
		const { updatedPlan, ruleId } = addLinkToPlan(firstPlan, 'column:1', 'column:1', LEFT_OVERVIEW);
		expect(updatedPlan.compareRules.map((rule) => rule.ruleId)).toEqual([ruleId]);
		expect(updatedPlan.fallbackMatching.amountRuleId).toBe(ruleId);
	});

	it('returns the existing link when the columns are already linked', () => {
		const plan = buildPlanWithTwoAmountChecks();
		expect(addLinkToPlan(plan, 'column:1', 'column:1', LEFT_OVERVIEW)).toEqual({
			updatedPlan: plan,
			ruleId: 'amount'
		});
	});
});

describe('changing and removing a link', () => {
	it('moves a link between pairing and checking', () => {
		const updatedPlan = changeLinkRole(buildPlanWithTwoAmountChecks(), 'fee', 'pair');
		expect(updatedPlan.keyRules.map((rule) => rule.ruleId)).toEqual(['fee']);
		expect(updatedPlan.compareRules.map((rule) => rule.ruleId)).toEqual(['amount']);
	});

	it('leaves the plan alone when the link is gone', () => {
		const plan = buildPlanWithTwoAmountChecks();
		expect(changeLinkRole(plan, 'missing', 'pair')).toBe(plan);
	});

	it('pairs leftovers by another amount once the amount link is removed', () => {
		const updatedPlan = removeLink(buildPlanWithTwoAmountChecks(), 'amount');
		expect(updatedPlan.fallbackMatching.amountRuleId).toBe('fee');
		expect(removeLink(updatedPlan, 'fee').fallbackMatching.amountRuleId).toBeNull();
	});
});
