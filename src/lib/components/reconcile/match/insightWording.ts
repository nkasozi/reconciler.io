import { formatAmountForDisplay } from '$lib/engine/amountParser';
import type { MatchInsight } from '$lib/engine/insights/insightTypes';
import { chooseByCount } from '../countWording';

export type InsightWording = {
	insightText: string;
	actionLabel: string;
	opensReview: boolean;
};

export function wordInsight(insight: MatchInsight): InsightWording {
	const rowCount = insight.affectedRowCount;
	const rowsText = `${rowCount.toLocaleString()} ${chooseByCount(rowCount, 'row', 'rows')}`;

	switch (insight.insightKind) {
		case 'amounts_nearly_agree':
			return {
				insightText: `${rowsText} ${chooseByCount(rowCount, 'is', 'are')} only out by rounding.`,
				actionLabel: `Allow ±${formatAmountForDisplay(insight.suggestedTolerance)}`,
				opensReview: false
			};
		case 'dates_nearly_agree': {
			const { suggestedToleranceDays } = insight;
			const daysText = `${suggestedToleranceDays} ${chooseByCount(suggestedToleranceDays, 'day', 'days')}`;
			return {
				insightText: `${rowsText} ${chooseByCount(rowCount, 'differs', 'differ')} by a few days.`,
				actionLabel: `Allow ${daysText}`,
				opensReview: false
			};
		}
		case 'leftovers_share_amounts':
			return {
				insightText: `${rowsText} left over on both sides ${chooseByCount(rowCount, 'has', 'have')} the same amount, up to ${insight.suggestedWindowDays} days apart.`,
				actionLabel: 'Pair them up',
				opensReview: false
			};
		case 'digits_look_swapped':
			return {
				insightText: `${rowsText} may have swapped digits: ${formatAmountForDisplay(insight.leftAmount)} against ${formatAmountForDisplay(insight.rightAmount)}.`,
				actionLabel: 'Show me',
				opensReview: true
			};
	}
}

/** Several rules can raise the same kind of insight, so the rule is part of the key. */
export function buildInsightKey(insight: MatchInsight): string {
	const ruleId = 'ruleId' in insight ? insight.ruleId : '';
	return `${insight.insightKind}-${ruleId}`;
}
