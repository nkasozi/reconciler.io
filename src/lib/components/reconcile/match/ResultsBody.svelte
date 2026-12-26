<script lang="ts">
	import type { GridView } from '$lib/engine/results/rowReferences';
	import type { ResultGridPage } from '$lib/engine/resultGrid';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import { CATEGORY_TITLES } from '../reconcileSession';
	import ResultList from '../ResultList.svelte';
	import ResultTableView from '../table/ResultTableView.svelte';
	import { RESULT_PAGE_SIZE } from '../workspace/resultPages.svelte';
	import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
	import type { ResultsLayout } from './resultsLayout';

	type ResultsBodyProps = {
		workspace: WorkspaceSession;
		stageId: string;
		labels: TableLabels;
		resultsLayout: ResultsLayout;
	};

	let { workspace, stageId, labels, resultsLayout }: ResultsBodyProps = $props();

	const session = workspace.session;

	let activeCategory = $derived(session.activeCategory);
	// A new key starts the view afresh: page one, and nothing left in the search box.
	let pileKey = $derived(`${stageId}-${activeCategory}`);
	let categoryTitle = $derived(
		CATEGORY_TITLES[activeCategory](labels.leftLabel, labels.rightLabel)
	);
	let reviewedItemKeys = $derived(new Set(session.reviewedItemKeysByStageId[stageId] ?? []));

	function toggleReviewed(itemKey: string): boolean {
		return workspace.toggleReviewed(stageId, itemKey);
	}

	function searchPile(searchText: string): boolean {
		void workspace.stageRunner.showCategory(stageId, activeCategory, 0, searchText);
		return true;
	}

	function showPage(pageNumber: number): boolean {
		void workspace.stageRunner.showCategory(
			stageId,
			activeCategory,
			pageNumber,
			session.activeSearchText
		);
		return true;
	}

	async function requestGridPage(
		view: GridView,
		pageNumber: number,
		pageSize: number,
		searchText: string
	): Promise<ResultGridPage> {
		const response = await workspace.stageRunner
			.requireMatchingEngine()
			.sendRequest<'result_grid'>({
				requestType: 'get_result_grid',
				stageId,
				view,
				pageNumber,
				pageSize,
				searchText
			});
		return response.gridPage;
	}
</script>

{#if resultsLayout === 'table'}
	{#key pileKey}
		<ResultTableView
			{labels}
			initialChoiceKey={activeCategory}
			refreshKey={session.resultsVersion}
			{requestGridPage}
		/>
	{/key}
{:else}
	{#key pileKey}
		<ResultList
			resultPage={session.resultPage}
			category={activeCategory}
			pageSize={RESULT_PAGE_SIZE}
			isLoadingPage={session.isLoadingPage}
			leftLabel={labels.leftLabel}
			rightLabel={labels.rightLabel}
			{categoryTitle}
			{reviewedItemKeys}
			activeSearchText={session.activeSearchText}
			onReviewToggled={toggleReviewed}
			onSearchChanged={searchPile}
			onPageChosen={showPage}
		/>
	{/key}
{/if}
