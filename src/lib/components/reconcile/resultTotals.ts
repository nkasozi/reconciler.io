import type { CategoryCounts } from '$lib/ports/matchingEngine';
import { CATEGORY_DISPLAY_ORDER } from './categoryStyles';

export function countAllResults(categoryCounts: CategoryCounts): number {
	return CATEGORY_DISPLAY_ORDER.reduce(
		(runningTotal, category) => runningTotal + categoryCounts[category],
		0
	);
}

/** Rounds down, so 100% is only ever shown when every single row matched. */
export function computeMatchedPercent(categoryCounts: CategoryCounts): number {
	const totalCount = countAllResults(categoryCounts);
	return totalCount > 0 ? Math.floor((categoryCounts.matched / totalCount) * 100) : 0;
}
