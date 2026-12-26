import { decodeColumnSource, guessFieldKindForColumn } from '$lib/engine/planEditing';
import { buildRule } from '$lib/engine/planning/fieldRules';
import type { FieldKind, FieldRule, MatchPlan } from '$lib/engine/types';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { listLinks, type LinkRole } from './linkerModel';

/** Links two columns. Columns that are already linked keep their existing link. */
export function addLinkToPlan(
	plan: MatchPlan,
	leftValue: string,
	rightValue: string,
	leftOverview: TableOverview
): { updatedPlan: MatchPlan; ruleId: string } {
	const existingLink = listLinks(plan).find(
		(link) => link.leftValue === leftValue && link.rightValue === rightValue
	);
	if (existingLink) return { updatedPlan: plan, ruleId: existingLink.ruleId };

	// Rows cannot be paired without at least one pairing link, so the first link becomes one.
	const role: LinkRole = plan.keyRules.length === 0 ? 'pair' : 'check';
	const fieldKind = chooseFieldKindForLink(role, leftOverview, leftValue);
	const ruleId = createLinkId();
	const newRule = buildRule(
		ruleId,
		fieldKind,
		decodeColumnSource(leftValue),
		decodeColumnSource(rightValue)
	);
	console.log(`[linkEditing] Linked ${leftValue} → ${rightValue} as ${role} (${fieldKind})`);

	return { updatedPlan: reconnectFallback(appendRule(plan, newRule, role)), ruleId };
}

export function changeLinkRole(plan: MatchPlan, ruleId: string, newRole: LinkRole): MatchPlan {
	const movingRule = listRules(plan).find((rule) => rule.ruleId === ruleId);
	if (!movingRule) return plan;
	return appendRule(withoutRule(plan, ruleId), movingRule, newRole);
}

export function replaceLinkRule(plan: MatchPlan, updatedRule: FieldRule): MatchPlan {
	const swapRule = (rule: FieldRule): FieldRule =>
		rule.ruleId === updatedRule.ruleId ? updatedRule : rule;
	return {
		...plan,
		keyRules: plan.keyRules.map(swapRule),
		compareRules: plan.compareRules.map(swapRule)
	};
}

export function removeLink(plan: MatchPlan, ruleId: string): MatchPlan {
	return reconnectFallback(withoutRule(plan, ruleId));
}

/**
 * Pairing what is left by amount and date needs one rule of each kind. Rules that are still in the
 * plan are kept; a missing one is replaced by the first rule of its kind.
 */
export function reconnectFallback(plan: MatchPlan): MatchPlan {
	const { amountRuleId, dateRuleId } = plan.fallbackMatching;
	return {
		...plan,
		fallbackMatching: {
			...plan.fallbackMatching,
			amountRuleId: keepOrFindRuleId(plan, amountRuleId, 'amount'),
			dateRuleId: keepOrFindRuleId(plan, dateRuleId, 'date')
		}
	};
}

/** Rows are paired on tidied-up references, so a pairing link never compares plain text. */
export function chooseFieldKindForLink(
	role: LinkRole,
	leftOverview: TableOverview,
	leftValue: string
): FieldKind {
	const guessedFieldKind = guessFieldKindForColumn(leftOverview, decodeColumnSource(leftValue));
	return role === 'pair' && guessedFieldKind === 'text' ? 'reference' : guessedFieldKind;
}

function listRules(plan: MatchPlan): FieldRule[] {
	return [...plan.keyRules, ...plan.compareRules];
}

function appendRule(plan: MatchPlan, rule: FieldRule, role: LinkRole): MatchPlan {
	switch (role) {
		case 'pair':
			return { ...plan, keyRules: [...plan.keyRules, rule] };
		case 'check':
			return { ...plan, compareRules: [...plan.compareRules, rule] };
	}
}

function withoutRule(plan: MatchPlan, ruleId: string): MatchPlan {
	const isAnotherRule = (rule: FieldRule): boolean => rule.ruleId !== ruleId;
	return {
		...plan,
		keyRules: plan.keyRules.filter(isAnotherRule),
		compareRules: plan.compareRules.filter(isAnotherRule)
	};
}

function keepOrFindRuleId(
	plan: MatchPlan,
	currentRuleId: string | null,
	fieldKind: FieldKind
): string | null {
	const rules = listRules(plan);
	const isStillInPlan = rules.some((rule) => rule.ruleId === currentRuleId);
	if (isStillInPlan) return currentRuleId;
	return rules.find((rule) => rule.fieldKind === fieldKind)?.ruleId ?? null;
}

// The time alone could repeat when two links are made within a millisecond.
function createLinkId(): string {
	const timePart = Date.now().toString(36);
	const randomPart = Math.random().toString(36).slice(2, 6);
	return `link-${timePart}-${randomPart}`;
}
