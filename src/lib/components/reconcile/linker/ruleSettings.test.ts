import { describe, expect, it } from 'vitest';
import { buildRule } from '$lib/engine/planning/fieldRules';
import {
	listRuleSettings,
	withAmountTolerance,
	withDateTolerance,
	withTextSimilarity
} from './ruleSettings';

const RULE = buildRule(
	'rule',
	'amount',
	{ sourceKind: 'column', columnIndex: 0 },
	{ sourceKind: 'column', columnIndex: 0 }
);

describe('settings offered for a link', () => {
	it('offers tolerances on checks only', () => {
		expect(listRuleSettings('amount', 'check')).toEqual(['amount_tolerance', 'amount_sign_mode']);
		expect(listRuleSettings('amount', 'pair')).toEqual(['amount_sign_mode']);
		expect(listRuleSettings('date', 'check')).toEqual(['date_tolerance']);
		expect(listRuleSettings('date', 'pair')).toEqual([]);
		expect(listRuleSettings('text', 'check')).toEqual(['text_similarity']);
		expect(listRuleSettings('text', 'pair')).toEqual([]);
		expect(listRuleSettings('reference', 'check')).toEqual([]);
	});
});

describe('typed settings', () => {
	const readTolerance = (typedValue: string): number =>
		withAmountTolerance(RULE, typedValue).amountTolerance;
	const readDays = (typedValue: string): number =>
		withDateTolerance(RULE, typedValue).dateToleranceDays;
	const readSimilarity = (typedValue: string): number =>
		withTextSimilarity(RULE, typedValue).textSimilarityPercent;

	it('never allow a negative tolerance', () => {
		expect(['0.5', '-1', ''].map(readTolerance)).toEqual([0.5, 0, 0]);
		expect(['2.6', '-3', ''].map(readDays)).toEqual([3, 0, 0]);
	});

	it('keep similarity between 1 and 100 percent', () => {
		expect(['80', '250', '-5', '0', ''].map(readSimilarity)).toEqual([80, 100, 1, 100, 100]);
	});
});
