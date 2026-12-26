<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { GridView } from '$lib/engine/results/rowReferences';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import { riseIn } from '../motion';
	import CellColourLegend from './CellColourLegend.svelte';
	import { createGridPageLoader, type RequestGridPage } from './gridPageLoader.svelte';
	import GridViewTabs from './GridViewTabs.svelte';
	import ResultTable from './ResultTable.svelte';
	import { countPages } from './resultPaging';
	import ResultTablePager from './ResultTablePager.svelte';
	import { buildGridViewChoices } from './resultTableStyles';

	type ResultTableViewProps = {
		labels: TableLabels;
		initialChoiceKey: string;
		/** Changes whenever the results are recalculated, which reloads the current page. */
		refreshKey: number;
		requestGridPage: RequestGridPage;
	};

	const PAUSE_IN_TYPING_IN_MILLISECONDS = 200;

	let { labels, initialChoiceKey, refreshKey, requestGridPage }: ResultTableViewProps = $props();

	const pageLoader = createGridPageLoader((view, page, pageSize, search) =>
		requestGridPage($state.snapshot(view), page, pageSize, search)
	);

	let chosenChoiceKey = $state(initialChoiceKey);
	let typedText = $state('');
	let searchText = $state('');
	let searchTimer: ReturnType<typeof setTimeout> | undefined;
	let pageNumber = $state(0);
	let expandedRowKey = $state<string | null>(null);
	let highlightedExplanation = $state<string | null>(null);

	let viewChoices = $derived(buildGridViewChoices(labels));
	let chosenView = $derived(
		(viewChoices.find((viewChoice) => viewChoice.choiceKey === chosenChoiceKey) ?? viewChoices[0])
			.view
	);

	$effect(() => {
		void refreshKey;
		void loadShownPage(chosenView, pageNumber, searchText);
	});
	onDestroy(() => clearTimeout(searchTimer));

	/** Recalculated results can have fewer pages, so a page past the end falls back to the last. */
	async function loadShownPage(view: GridView, page: number, search: string): Promise<void> {
		const wasLoaded = await pageLoader.loadPage(view, page, search);
		if (!wasLoaded) return;

		const totalRowCount = pageLoader.gridPage?.totalRowCount ?? 0;
		const lastPageNumber = countPages(totalRowCount) - 1;
		if (page > lastPageNumber) showPage(lastPageNumber);
	}

	function searchWhenTypingPauses(): void {
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => {
			searchText = typedText;
			showPage(0);
		}, PAUSE_IN_TYPING_IN_MILLISECONDS);
	}

	function chooseView(choiceKey: string): boolean {
		chosenChoiceKey = choiceKey;
		expandedRowKey = null;
		return showPage(0);
	}

	function showPage(newPageNumber: number): boolean {
		pageNumber = newPageNumber;
		return true;
	}

	// Pressing a coloured cell in an open row points at its reason instead of closing the row.
	function toggleRow(rowKey: string, explanationToHighlight: string | null): boolean {
		const isClosingRow = expandedRowKey === rowKey && explanationToHighlight === null;
		expandedRowKey = isClosingRow ? null : rowKey;
		highlightedExplanation = explanationToHighlight;
		return true;
	}
</script>

<section class="space-y-3" in:riseIn>
	<div class="flex flex-col items-center gap-3">
		<GridViewTabs {viewChoices} {chosenChoiceKey} onChoiceMade={chooseView} />
		<input
			type="search"
			placeholder="Search any cell…"
			bind:value={typedText}
			oninput={searchWhenTypingPauses}
			class="rounded-control w-full shrink-0 border-gray-700 bg-gray-800 text-sm text-white placeholder:text-gray-500 focus:border-blue-400 focus:ring-blue-400 sm:w-80"
		/>
	</div>

	<CellColourLegend />

	{#if pageLoader.loadErrorMessage}
		<p class="rounded-card bg-gray-800 p-4 text-sm text-red-300">{pageLoader.loadErrorMessage}</p>
	{:else if pageLoader.gridPage}
		<ResultTable
			gridPage={pageLoader.gridPage}
			{labels}
			{searchText}
			isLoading={pageLoader.isLoading}
			{expandedRowKey}
			{highlightedExplanation}
			onRowToggled={toggleRow}
		/>
		<ResultTablePager
			totalRowCount={pageLoader.gridPage.totalRowCount}
			{pageNumber}
			onPageChosen={showPage}
		/>
	{:else}
		<div class="rounded-card h-64 animate-pulse bg-gray-800"></div>
	{/if}
</section>
