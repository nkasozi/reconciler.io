import type { TableLabels } from '$lib/engine/workflowTypes';
import type { CategoryCounts, TableOverview } from '$lib/ports/matchingEngine';
import { chooseByCount } from '../countWording';
import { describeLinkColumns, type LinkView } from '../linker/linkerModel';
import { countAllResults } from '../resultTotals';

export function describeMatchHeadline(
	categoryCounts: CategoryCounts | null,
	{ leftLabel, rightLabel }: TableLabels
): string {
	if (!categoryCounts) return `Help us match ${leftLabel} with ${rightLabel}`;

	const totalCount = countAllResults(categoryCounts);
	const pairedCount = categoryCounts.matched + categoryCounts.needs_review;
	const isNothingPaired = totalCount > 0 && pairedCount === 0;
	if (isNothingPaired) return `Nothing in ${leftLabel} was found in ${rightLabel}`;

	const problemCount = totalCount - categoryCounts.matched;
	if (problemCount === 0) return 'Everything matches';

	const thingsText = chooseByCount(problemCount, 'thing', 'things');
	return `${problemCount.toLocaleString()} ${thingsText} to look at`;
}

function describeTolerance({ role, rule }: LinkView): string {
	if (role === 'pair') return '';

	switch (rule.fieldKind) {
		case 'amount':
			return rule.amountTolerance > 0 ? ` ±${rule.amountTolerance}` : '';
		case 'date':
			return rule.dateToleranceDays > 0 ? ` ±${rule.dateToleranceDays}d` : '';
		default:
			return '';
	}
}

/** Says a column name once when both sides use the same one. */
export function describeLinkBriefly(
	link: LinkView,
	leftOverview: TableOverview,
	rightOverview: TableOverview
): string {
	const columnsText = describeLinkColumns(link, leftOverview, rightOverview);
	const [leftName, rightName] = columnsText.split(' ↔ ');
	const shortText = leftName === rightName ? leftName : columnsText.replace('↔', '⇄');

	return `${shortText}${describeTolerance(link)}`;
}
