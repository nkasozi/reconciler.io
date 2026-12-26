import type { MatchPlan } from '$lib/engine/types';

function changeFallback(
	plan: MatchPlan,
	fallbackChanges: Partial<MatchPlan['fallbackMatching']>
): MatchPlan {
	return {
		...plan,
		fallbackMatching: { ...plan.fallbackMatching, ...fallbackChanges }
	};
}

/** Pairing leftovers needs both an amount and a date column to be linked. */
export function canPairLeftoversByAmount(plan: MatchPlan): boolean {
	const linkedFieldKinds = [...plan.keyRules, ...plan.compareRules].map((rule) => rule.fieldKind);
	return linkedFieldKinds.includes('amount') && linkedFieldKinds.includes('date');
}

export function setLeftoverPairing(plan: MatchPlan, isEnabled: boolean): MatchPlan {
	return changeFallback(plan, { isEnabled });
}

/** Anything that is not a positive number means "the same day". */
export function setLeftoverDateWindow(plan: MatchPlan, typedDays: string): MatchPlan {
	return changeFallback(plan, { dateWindowDays: Math.max(0, Number(typedDays) || 0) });
}
