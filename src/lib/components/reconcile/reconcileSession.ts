import type { DateOrder } from '$lib/engine/dateParser';
import type { ResultCategory } from '$lib/engine/results/resultCategories';
import type { TableLabels } from '$lib/engine/workflowTypes';
import type { CategoryCounts } from '$lib/ports/matchingEngine';

const MONTH_FIRST_LOCALES = ['en-us', 'en-ph', 'en-ca'];
const DOWNLOAD_LINK_LIFETIME_IN_MILLISECONDS = 5000;

export const CATEGORY_TITLES: Record<
	ResultCategory,
	(leftLabel: string, rightLabel: string) => string
> = {
	needs_review: () => 'Paired, but something is different',
	only_left: (leftLabel) => `Only in ${leftLabel}`,
	only_right: (_, rightLabel) => `Only in ${rightLabel}`,
	matched: () => 'Matched exactly'
};

/** Shorter than `CATEGORY_TITLES`, to fit on a pile. */
export function buildPileTitles(labels: TableLabels): Record<ResultCategory, string> {
	return {
		matched: 'Matched',
		needs_review: 'Needs a look',
		only_left: `Only in ${labels.leftLabel}`,
		only_right: `Only in ${labels.rightLabel}`
	};
}

export function chooseFirstInterestingCategory(categoryCounts: CategoryCounts): ResultCategory {
	const categoriesInPriorityOrder: ResultCategory[] = [
		'needs_review',
		'only_left',
		'only_right',
		'matched'
	];

	return categoriesInPriorityOrder.find((category) => categoryCounts[category] > 0) ?? 'matched';
}

export function guessDateOrderFromBrowserLanguage(browserLanguage: string): DateOrder {
	const isMonthFirst = MONTH_FIRST_LOCALES.includes(browserLanguage.toLowerCase());
	return isMonthFirst ? 'month_first' : 'day_first';
}

export function downloadBytesAsFile(
	fileBytes: ArrayBuffer,
	downloadFileName: string,
	mimeType: string
): boolean {
	const downloadUrl = URL.createObjectURL(new Blob([fileBytes], { type: mimeType }));

	const temporaryLink = document.createElement('a');
	temporaryLink.href = downloadUrl;
	temporaryLink.download = downloadFileName;
	document.body.appendChild(temporaryLink);
	temporaryLink.click();
	temporaryLink.remove();

	// Revoking straight away can cancel the download in some browsers.
	setTimeout(() => URL.revokeObjectURL(downloadUrl), DOWNLOAD_LINK_LIFETIME_IN_MILLISECONDS);
	return true;
}
