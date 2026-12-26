import { canPairByDateAlone, suggestDateRule } from './planning/dateRuleSuggestion';
import { suggestAmountRule } from './planning/amountRuleSuggestion';
import { buildRuleForColumns } from './planning/fieldRules';
import { findBestKeyColumnPair, type KeyColumnPair } from './planning/keyColumnPair';
import { profileTable, type ProfiledTable } from './planning/profiledTable';
import { keepRulesThatGenuinelyCorrespond } from './planning/ruleAgreement';
import { buildSameNameColumnRules } from './planning/sameNameRules';
import type { DataTable, FallbackMatchingSettings, FieldRule, MatchPlan } from './types';

export type SuggestedPlan = {
	plan: MatchPlan;
	keyOverlapPercent: number;
	confidenceLevel: 'high' | 'medium' | 'low';
};

type KeyStrategy = 'reference' | 'unique_date' | 'amount_and_date';

/** The building blocks every later step of the suggestion chooses from. */
type RuleIngredients = {
	left: ProfiledTable;
	right: ProfiledTable;
	/** `null` when no two columns share enough values to pair rows by. */
	referenceRule: FieldRule | null;
	amountRule: FieldRule | null;
	dateRule: FieldRule | null;
};

const MINIMUM_USEFUL_KEY_OVERLAP = 0.2;
const DEFAULT_FALLBACK_WINDOW_DAYS = 3;
const HIGH_CONFIDENCE_OVERLAP_PERCENT = 60;
const MEDIUM_CONFIDENCE_OVERLAP_PERCENT = 20;

export function suggestMatchPlan(leftTable: DataTable, rightTable: DataTable): SuggestedPlan {
	const left = profileTable(leftTable);
	const right = profileTable(rightTable);
	const bestKeyPair = findBestKeyColumnPair(left, right);
	console.log('[planSuggester] Best key pair', describeKeyPairForLog(bestKeyPair));

	const ingredients = prepareRuleIngredients(left, right, bestKeyPair);
	const keyStrategy = chooseKeyStrategy(ingredients);
	console.log(`[planSuggester] Key strategy: ${keyStrategy}`);

	const keyRules = buildKeyRules(keyStrategy, ingredients);
	const compareRules = buildCompareRules(keyStrategy, keyRules, ingredients);
	const keyOverlapPercent = Math.round((bestKeyPair?.overlapShare ?? 0) * 100);

	return {
		plan: {
			keyRules: keyRules.length > 0 ? keyRules : buildLastResortKeyRules(bestKeyPair),
			compareRules,
			fallbackMatching: buildFallbackSettings(ingredients.amountRule, [
				...keyRules,
				...compareRules
			])
		},
		keyOverlapPercent,
		confidenceLevel: decideConfidenceLevel(keyOverlapPercent, ingredients)
	};
}

/** Leaves the sampled cell values out: file contents never belong in the console. */
function describeKeyPairForLog(bestKeyPair: KeyColumnPair | null): object | null {
	if (!bestKeyPair) return null;

	return {
		leftColumnName: bestKeyPair.leftProfile.columnName,
		rightColumnName: bestKeyPair.rightProfile.columnName,
		overlapShare: bestKeyPair.overlapShare
	};
}

function prepareRuleIngredients(
	left: ProfiledTable,
	right: ProfiledTable,
	bestKeyPair: KeyColumnPair | null
): RuleIngredients {
	const hasUsefulKey =
		bestKeyPair !== null && bestKeyPair.overlapShare >= MINIMUM_USEFUL_KEY_OVERLAP;
	const referenceRule = hasUsefulKey ? buildReferenceRule(bestKeyPair) : null;

	return {
		left,
		right,
		referenceRule,
		amountRule: suggestAmountRule(left, right),
		dateRule: suggestDateRule(left, right, keepPresentRules(referenceRule))
	};
}

function buildReferenceRule({ leftProfile, rightProfile }: KeyColumnPair): FieldRule {
	return buildRuleForColumns({
		ruleId: 'key-1',
		fieldKind: 'reference',
		leftProfile,
		rightProfile
	});
}

function keepPresentRules(...rules: (FieldRule | null)[]): FieldRule[] {
	return rules.filter((rule) => rule !== null);
}

function chooseKeyStrategy({ left, right, referenceRule, dateRule }: RuleIngredients): KeyStrategy {
	if (referenceRule) return 'reference';

	const canUseDateAsKey = dateRule !== null && canPairByDateAlone(left, right);
	return canUseDateAsKey ? 'unique_date' : 'amount_and_date';
}

function buildKeyRules(
	keyStrategy: KeyStrategy,
	{ referenceRule, amountRule, dateRule }: RuleIngredients
): FieldRule[] {
	switch (keyStrategy) {
		case 'reference':
			return keepPresentRules(referenceRule);
		case 'unique_date':
			// Keys are compared for equality, so a tolerance would promise something they cannot do.
			return dateRule ? [{ ...dateRule, dateToleranceDays: 0 }] : [];
		case 'amount_and_date':
			return keepPresentRules(amountRule, dateRule);
	}
}

function buildCompareRules(
	keyStrategy: KeyStrategy,
	keyRules: FieldRule[],
	{ left, right, amountRule, dateRule }: RuleIngredients
): FieldRule[] {
	const mainRules = keepPresentRules(amountRule, dateRule);
	const keyRuleIds = new Set(keyRules.map((keyRule) => keyRule.ruleId));
	const candidateRules = [
		...mainRules.filter((rule) => !keyRuleIds.has(rule.ruleId)),
		...buildSameNameColumnRules(left, right, [...keyRules, ...mainRules])
	];

	// Only a reference pairs rows reliably enough to judge whether other columns belong together.
	return keyStrategy === 'reference'
		? keepRulesThatGenuinelyCorrespond(left.table, right.table, keyRules, candidateRules)
		: candidateRules;
}

/** A weak reference still gives the person something to adjust, where no key at all would not run. */
function buildLastResortKeyRules(bestKeyPair: KeyColumnPair | null): FieldRule[] {
	return bestKeyPair ? [buildReferenceRule(bestKeyPair)] : [];
}

function buildFallbackSettings(
	amountRule: FieldRule | null,
	planRules: FieldRule[]
): FallbackMatchingSettings {
	const dateRule = planRules.find((rule) => rule.fieldKind === 'date');

	return {
		isEnabled: amountRule !== null && dateRule !== undefined,
		amountRuleId: amountRule?.ruleId ?? null,
		dateRuleId: dateRule?.ruleId ?? null,
		dateWindowDays: DEFAULT_FALLBACK_WINDOW_DAYS
	};
}

function decideConfidenceLevel(
	keyOverlapPercent: number,
	{ referenceRule, amountRule, dateRule }: RuleIngredients
): SuggestedPlan['confidenceLevel'] {
	const canPairByAmountAndDate = referenceRule === null && amountRule !== null && dateRule !== null;
	const isHighConfidence =
		keyOverlapPercent >= HIGH_CONFIDENCE_OVERLAP_PERCENT || canPairByAmountAndDate;
	if (isHighConfidence) return 'high';

	return keyOverlapPercent >= MEDIUM_CONFIDENCE_OVERLAP_PERCENT ? 'medium' : 'low';
}
