import { findAmountInsights } from './insights/amountInsights';
import { findDateInsights } from './insights/dateInsights';
import type { InsightContext, MatchInsight } from './insights/insightTypes';
import { findLeftoverInsights } from './insights/leftoverInsights';
import type { FieldRule, MatchPlan } from './types';

/** Looks for small changes to the plan that would explain many differences at once. */
export function findMatchInsights(context: InsightContext): MatchInsight[] {
	const insights = [
		...context.plan.compareRules.flatMap((rule) => findInsightsForRule(context, rule)),
		...findLeftoverInsights(context)
	];

	console.log(
		`[matchInsights] Found ${insights.length} insights`,
		insights.map((insight) => insight.insightKind)
	);
	return insights;
}

function findInsightsForRule(context: InsightContext, rule: FieldRule): MatchInsight[] {
	switch (rule.fieldKind) {
		case 'amount':
			return findAmountInsights(context, rule);
		case 'date':
			return findDateInsights(context, rule);
		case 'reference':
		case 'text':
			return [];
	}
}

export function applyInsightToPlan(plan: MatchPlan, insight: MatchInsight): MatchPlan {
	switch (insight.insightKind) {
		case 'amounts_nearly_agree':
			return changeCompareRule(plan, insight.ruleId, {
				amountTolerance: insight.suggestedTolerance
			});
		case 'dates_nearly_agree':
			return changeCompareRule(plan, insight.ruleId, {
				dateToleranceDays: insight.suggestedToleranceDays
			});
		case 'leftovers_share_amounts':
			return turnOnFallbackMatching(plan, insight.suggestedWindowDays);
		case 'digits_look_swapped':
			// A typing mistake has to be corrected in the file; no rule should excuse it.
			return plan;
	}
}

function changeCompareRule(
	plan: MatchPlan,
	ruleId: string,
	changes: Partial<FieldRule>
): MatchPlan {
	return {
		...plan,
		compareRules: plan.compareRules.map((rule) =>
			rule.ruleId === ruleId ? { ...rule, ...changes } : rule
		)
	};
}

function turnOnFallbackMatching(plan: MatchPlan, dateWindowDays: number): MatchPlan {
	const allRules = [...plan.keyRules, ...plan.compareRules];

	return {
		...plan,
		fallbackMatching: {
			isEnabled: true,
			amountRuleId: allRules.find((rule) => rule.fieldKind === 'amount')?.ruleId ?? null,
			dateRuleId: allRules.find((rule) => rule.fieldKind === 'date')?.ruleId ?? null,
			dateWindowDays
		}
	};
}
