import type { AmountSignMode, FieldKind, FieldRule } from '$lib/engine/types';
import type { LinkRole } from './linkerModel';

export type RuleSetting =
	| 'amount_tolerance'
	| 'amount_sign_mode'
	| 'date_tolerance'
	| 'text_similarity';

const FULL_SIMILARITY_PERCENT = 100;
const LOWEST_SIMILARITY_PERCENT = 1;

export const SIGN_MODE_LABELS: Record<AmountSignMode, string> = {
	same_sign: 'Same + / − in both',
	opposite_sign: 'Flipped (+ in one, − in other)',
	ignore_sign: 'Ignore + / −'
};

/** Tolerances only apply to checks, because rows are paired on values that agree exactly. */
export function listRuleSettings(fieldKind: FieldKind, role: LinkRole): RuleSetting[] {
	const isCheck = role === 'check';
	switch (fieldKind) {
		case 'amount':
			return isCheck ? ['amount_tolerance', 'amount_sign_mode'] : ['amount_sign_mode'];
		case 'date':
			return isCheck ? ['date_tolerance'] : [];
		case 'text':
			return isCheck ? ['text_similarity'] : [];
		case 'reference':
			return [];
	}
}

export function withFieldKind(rule: FieldRule, chosenValue: string): FieldRule {
	return { ...rule, fieldKind: chosenValue as FieldKind };
}

export function withAmountSignMode(rule: FieldRule, chosenValue: string): FieldRule {
	return { ...rule, amountSignMode: chosenValue as AmountSignMode };
}

// Each of these turns an empty or unreadable field into the strictest setting.
export function withAmountTolerance(rule: FieldRule, typedValue: string): FieldRule {
	return { ...rule, amountTolerance: Math.max(0, Number(typedValue) || 0) };
}

export function withDateTolerance(rule: FieldRule, typedValue: string): FieldRule {
	return { ...rule, dateToleranceDays: Math.max(0, Math.round(Number(typedValue) || 0)) };
}

export function withTextSimilarity(rule: FieldRule, typedValue: string): FieldRule {
	const typedPercent = Number(typedValue) || FULL_SIMILARITY_PERCENT;
	return {
		...rule,
		textSimilarityPercent: Math.min(
			FULL_SIMILARITY_PERCENT,
			Math.max(LOWEST_SIMILARITY_PERCENT, typedPercent)
		)
	};
}
