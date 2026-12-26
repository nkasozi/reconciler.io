import type { ColumnProfile } from '../columnRoles';
import type { ColumnSource, FieldKind, FieldRule } from '../types';

export type RuleColumns = {
	ruleId: string;
	fieldKind: FieldKind;
	leftProfile: ColumnProfile;
	rightProfile: ColumnProfile;
};

// Callers in the UI use these positions, so they stay until every caller moves to an options object.
// eslint-disable-next-line max-params
export function buildRule(
	ruleId: string,
	fieldKind: FieldKind,
	leftSource: ColumnSource,
	rightSource: ColumnSource,
	overrides: Partial<FieldRule> = {}
): FieldRule {
	return {
		ruleId,
		fieldKind,
		leftSource,
		rightSource,
		amountTolerance: 0,
		dateToleranceDays: 0,
		textSimilarityPercent: 100,
		amountSignMode: 'same_sign',
		...overrides
	};
}

export function buildRuleForColumns(
	{ ruleId, fieldKind, leftProfile, rightProfile }: RuleColumns,
	overrides: Partial<FieldRule> = {}
): FieldRule {
	return buildRule(
		ruleId,
		fieldKind,
		createColumnSource(leftProfile),
		createColumnSource(rightProfile),
		overrides
	);
}

export function createColumnSource(profile: ColumnProfile): ColumnSource {
	return { sourceKind: 'column', columnIndex: profile.columnIndex };
}
