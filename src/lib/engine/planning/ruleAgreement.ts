import { readComparableDayNumber, type RowReadContext } from '../fieldValues';
import { BLANK_KEY, buildCompositeKey } from '../matching/compositeKeys';
import { evaluateRuleForPair } from '../matching/ruleEvaluation';
import type { DataTable, FieldRule } from '../types';
import {
	MAXIMUM_LEFT_ROWS_TO_PROBE,
	MAXIMUM_RIGHT_ROWS_TO_INDEX,
	sampleEvenly
} from './evenSample';

/** Two rows, one per file, that share a key and so should describe the same transaction. */
type SampledPair = { leftContext: RowReadContext; rightContext: RowReadContext };

type RuleAgreement = {
	agreementShare: number;
	/** Four in five sampled pairs are at most this many days apart; infinite without any dates. */
	typicalDayGap: number;
};

const MAXIMUM_PAIRS_TO_SAMPLE = 400;
const MINIMUM_PAIRS_TO_JUDGE = 3;
const MINIMUM_AGREEMENT_SHARE_TO_KEEP_RULE = 0.6;
const MAXIMUM_AUTO_DATE_TOLERANCE_DAYS = 3;
const TYPICAL_GAP_PERCENTILE = 0.8;

/** Drops suggested comparisons between columns that share a name or type but not their values. */
export function keepRulesThatGenuinelyCorrespond(
	leftTable: DataTable,
	rightTable: DataTable,
	keyRules: FieldRule[],
	candidateRules: FieldRule[]
): FieldRule[] {
	if (keyRules.length === 0) return candidateRules;

	const sampledPairs = samplePairsSharingKey(leftTable, rightTable, keyRules);
	return candidateRules
		.map((candidateRule) => refineRule(candidateRule, sampledPairs))
		.filter((refinedRule) => refinedRule !== null);
}

/** Returns the rule, possibly with a wider date tolerance, or `null` to drop it. */
function refineRule(candidateRule: FieldRule, sampledPairs: SampledPair[]): FieldRule | null {
	// Amounts are what people reconcile, so a disagreement there is a finding, not a bad rule.
	if (candidateRule.fieldKind === 'amount') return candidateRule;

	const { agreementShare, typicalDayGap } = measureRuleAgreement(candidateRule, sampledPairs);
	console.log(
		`[ruleAgreement] Rule ${candidateRule.ruleId} (${candidateRule.fieldKind}) agrees on ${Math.round(agreementShare * 100)}% of ${sampledPairs.length} sampled pairs`
	);

	if (sampledPairs.length < MINIMUM_PAIRS_TO_JUDGE) return candidateRule;
	if (agreementShare < MINIMUM_AGREEMENT_SHARE_TO_KEEP_RULE) return null;
	if (candidateRule.fieldKind !== 'date') return candidateRule;
	if (typicalDayGap > MAXIMUM_AUTO_DATE_TOLERANCE_DAYS) return null;

	return {
		...candidateRule,
		dateToleranceDays: Math.max(candidateRule.dateToleranceDays, typicalDayGap)
	};
}

/** Files often have several dates, such as invoice and due date; picks the two that move together. */
export function chooseBestCorrespondingDateRule(
	leftTable: DataTable,
	rightTable: DataTable,
	keyRules: FieldRule[],
	candidateDateRules: FieldRule[]
): FieldRule | null {
	const hasNothingToCompare = candidateDateRules.length <= 1 || keyRules.length === 0;
	if (hasNothingToCompare) return candidateDateRules[0] ?? null;

	const sampledPairs = samplePairsSharingKey(leftTable, rightTable, keyRules);
	const [bestRule] = candidateDateRules
		.map((candidateRule) => ({
			candidateRule,
			ruleAgreement: measureRuleAgreement(candidateRule, sampledPairs)
		}))
		.sort(
			(first, second) =>
				first.ruleAgreement.typicalDayGap - second.ruleAgreement.typicalDayGap ||
				second.ruleAgreement.agreementShare - first.ruleAgreement.agreementShare
		);
	console.log(
		'[ruleAgreement] Best corresponding date columns',
		bestRule.candidateRule.leftSource,
		bestRule.candidateRule.rightSource,
		bestRule.ruleAgreement.typicalDayGap
	);

	return bestRule.candidateRule;
}

function samplePairsSharingKey(
	leftTable: DataTable,
	rightTable: DataTable,
	keyRules: FieldRule[]
): SampledPair[] {
	const rightContextByKey = indexFirstRowOfEachKey(rightTable, keyRules);
	const sampledPairs: SampledPair[] = [];

	for (const row of sampleEvenly(leftTable.rows, MAXIMUM_LEFT_ROWS_TO_PROBE)) {
		if (sampledPairs.length >= MAXIMUM_PAIRS_TO_SAMPLE) break;

		const leftContext: RowReadContext = { row, side: 'left', dateOrder: leftTable.dateOrder };
		const rightContext = rightContextByKey.get(buildCompositeKey(leftContext, keyRules));
		if (rightContext) sampledPairs.push({ leftContext, rightContext });
	}

	return sampledPairs;
}

function indexFirstRowOfEachKey(
	rightTable: DataTable,
	keyRules: FieldRule[]
): Map<string, RowReadContext> {
	const contextByKey = new Map<string, RowReadContext>();

	for (const row of rightTable.rows.slice(0, MAXIMUM_RIGHT_ROWS_TO_INDEX)) {
		const context: RowReadContext = { row, side: 'right', dateOrder: rightTable.dateOrder };
		const rowKey = buildCompositeKey(context, keyRules);
		const isFirstRowWithKey = rowKey !== BLANK_KEY && !contextByKey.has(rowKey);
		if (isFirstRowWithKey) contextByKey.set(rowKey, context);
	}

	return contextByKey;
}

function measureRuleAgreement(
	candidateRule: FieldRule,
	sampledPairs: SampledPair[]
): RuleAgreement {
	const forgivingRule: FieldRule = {
		...candidateRule,
		dateToleranceDays: MAXIMUM_AUTO_DATE_TOLERANCE_DAYS
	};
	const agreeingPairCount = sampledPairs.filter(
		({ leftContext, rightContext }) =>
			evaluateRuleForPair(forgivingRule, leftContext, rightContext).isMatch
	).length;

	return {
		agreementShare: sampledPairs.length === 0 ? 1 : agreeingPairCount / sampledPairs.length,
		typicalDayGap: measureTypicalDayGap(candidateRule, sampledPairs)
	};
}

function measureTypicalDayGap(candidateRule: FieldRule, sampledPairs: SampledPair[]): number {
	if (candidateRule.fieldKind !== 'date') return Number.POSITIVE_INFINITY;

	const sortedDayGaps = sampledPairs
		.flatMap(({ leftContext, rightContext }) => {
			const leftDay = readComparableDayNumber(leftContext, candidateRule);
			const rightDay = readComparableDayNumber(rightContext, candidateRule);
			return leftDay === null || rightDay === null ? [] : [Math.abs(leftDay - rightDay)];
		})
		.sort((first, second) => first - second);

	const typicalPosition = Math.floor(sortedDayGaps.length * TYPICAL_GAP_PERCENTILE);
	return sortedDayGaps[typicalPosition] ?? Number.POSITIVE_INFINITY;
}
