import type { ResultCategory } from '$lib/engine/results/resultCategories';
import type { ResultItem } from '$lib/engine/results/resultItems';

/** Saved with the reconciliation, so the shape of a key must not change. */
export function buildReviewKey(category: ResultCategory, resultItem: ResultItem): string {
	return `${category}|${resultItem.leftRowNumber ?? ''}|${resultItem.rightRowNumber ?? ''}`;
}

export function countReviewed(reviewedItemKeys: Set<string>, category: ResultCategory): number {
	return [...reviewedItemKeys].filter((itemKey) => itemKey.startsWith(`${category}|`)).length;
}

export function countPages(totalItemCount: number, pageSize: number): number {
	return Math.max(1, Math.ceil(totalItemCount / pageSize));
}
