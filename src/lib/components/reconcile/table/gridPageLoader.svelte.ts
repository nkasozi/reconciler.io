import type { GridView } from '$lib/engine/results/rowReferences';
import type { ResultGridPage } from '$lib/engine/resultGrid';
import { RESULT_PAGE_SIZE } from './resultPaging';

export type RequestGridPage = (
	view: GridView,
	pageNumber: number,
	pageSize: number,
	searchText: string
) => Promise<ResultGridPage>;

/** Loads one page of rows at a time, keeping the previous page on show until the next arrives. */
export function createGridPageLoader(requestGridPage: RequestGridPage) {
	let gridPage = $state<ResultGridPage | null>(null);
	let isLoading = $state(false);
	let loadErrorMessage = $state('');
	let latestRequestNumber = 0;

	async function loadPage(
		view: GridView,
		pageNumber: number,
		searchText: string
	): Promise<boolean> {
		// Answers can arrive out of order while someone types, so only the latest one is shown.
		const requestNumber = ++latestRequestNumber;
		const isLatestRequest = (): boolean => requestNumber === latestRequestNumber;
		isLoading = true;

		try {
			const loadedPage = await requestGridPage(view, pageNumber, RESULT_PAGE_SIZE, searchText);
			if (!isLatestRequest()) return false;
			gridPage = loadedPage;
			loadErrorMessage = '';
			return true;
		} catch (error) {
			console.error('[gridPageLoader] Could not load a page of rows', error);
			if (!isLatestRequest()) return false;

			loadErrorMessage = error instanceof Error ? error.message : 'Could not load these rows.';
			return false;
		} finally {
			if (isLatestRequest()) isLoading = false;
		}
	}

	return {
		get gridPage() {
			return gridPage;
		},
		get isLoading() {
			return isLoading;
		},
		get loadErrorMessage() {
			return loadErrorMessage;
		},
		loadPage
	};
}
