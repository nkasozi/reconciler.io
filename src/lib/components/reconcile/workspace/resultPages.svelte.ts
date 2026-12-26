import type { ResultCategory } from '$lib/engine/results/resultCategories';
import type { CategoryCounts, MatchingEngineGateway } from '$lib/ports/matchingEngine';
import { chooseFirstInterestingCategory } from '../reconcileSession';
import { createLatestRequestTracker } from './latestRequestTracker';
import { findStageById, type WorkspaceState } from './workspaceState.svelte';

export const RESULT_PAGE_SIZE = 25;
const FIRST_PAGE_NUMBER = 0;

export function createResultPages(
	session: WorkspaceState,
	requireMatchingEngine: () => MatchingEngineGateway
) {
	const requestTracker = createLatestRequestTracker();

	async function showCategory(
		stageId: string,
		category: ResultCategory,
		pageNumber = FIRST_PAGE_NUMBER,
		searchText = ''
	): Promise<boolean> {
		session.activeCategory = category;
		session.activeSearchText = searchText;
		session.isLoadingPage = true;
		const isStillLatest = requestTracker.begin(stageId);

		try {
			const response = await requireMatchingEngine().sendRequest<'result_page'>({
				requestType: 'get_result_page',
				stageId,
				category,
				pageNumber,
				pageSize: RESULT_PAGE_SIZE,
				searchText
			});

			const isStillWanted = isStillLatest() && session.activeStageId === stageId;
			if (isStillWanted) session.resultPage = response.page;
			return isStillWanted;
		} finally {
			if (isStillLatest()) session.isLoadingPage = false;
		}
	}

	function canStayOnCurrentPile(categoryCounts: CategoryCounts): boolean {
		return session.resultPage !== null && categoryCounts[session.activeCategory] > 0;
	}

	/** After a re-run, keeps the person where they were unless that pile is now empty. */
	async function refreshActiveResults(): Promise<boolean> {
		const activeStage = findStageById(session, session.activeStageId);
		if (!activeStage?.runSummary) return false;

		const { categoryCounts } = activeStage.runSummary;
		if (canStayOnCurrentPile(categoryCounts)) {
			return showCategory(
				activeStage.stageId,
				session.activeCategory,
				FIRST_PAGE_NUMBER,
				session.activeSearchText
			);
		}
		return showCategory(activeStage.stageId, chooseFirstInterestingCategory(categoryCounts));
	}

	return { showCategory, refreshActiveResults };
}
