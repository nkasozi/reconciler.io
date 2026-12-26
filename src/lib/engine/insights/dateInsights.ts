import { createRowReadContext, readComparableDayNumber } from '../fieldValues';
import type { FieldRule, PairedRow } from '../types';
import {
	findLargest,
	listPairsFailingRule,
	type InsightContext,
	type MatchInsight
} from './insightTypes';

const LARGEST_DATE_GAP_WORTH_SUGGESTING_IN_DAYS = 7;

export function findDateInsights(context: InsightContext, rule: FieldRule): MatchInsight[] {
	const smallDayGaps = listPairsFailingRule(context, rule)
		.map((pairedRow) => measureDayGap(context, rule, pairedRow))
		.filter((dayGap) => dayGap <= LARGEST_DATE_GAP_WORTH_SUGGESTING_IN_DAYS);
	if (smallDayGaps.length === 0) return [];

	return [
		{
			insightKind: 'dates_nearly_agree',
			ruleId: rule.ruleId,
			affectedRowCount: smallDayGaps.length,
			suggestedToleranceDays: findLargest(smallDayGaps)
		}
	];
}

/** Infinite when either date is missing, because no tolerance could make such a pair agree. */
function measureDayGap(context: InsightContext, rule: FieldRule, pairedRow: PairedRow): number {
	const { leftRowIndex, rightRowIndex } = pairedRow;
	const leftContext = createRowReadContext(context.leftTable, 'left', leftRowIndex);
	const rightContext = createRowReadContext(context.rightTable, 'right', rightRowIndex);
	const leftDay = readComparableDayNumber(leftContext, rule);
	const rightDay = readComparableDayNumber(rightContext, rule);

	return leftDay === null || rightDay === null
		? Number.POSITIVE_INFINITY
		: Math.abs(leftDay - rightDay);
}
