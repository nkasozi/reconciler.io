<script lang="ts">
	import type { ResultGridPage } from '$lib/engine/resultGrid';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import ResultTableHead from './ResultTableHead.svelte';
	import ResultTableRow from './ResultTableRow.svelte';
	import { countTableColumns } from './resultTableStyles';

	type ResultTableProps = {
		gridPage: ResultGridPage;
		labels: TableLabels;
		searchText: string;
		isLoading: boolean;
		expandedRowKey: string | null;
		highlightedExplanation: string | null;
		onRowToggled: (rowKey: string, explanationToHighlight: string | null) => boolean;
	};

	let {
		gridPage,
		labels,
		searchText,
		isLoading,
		expandedRowKey,
		highlightedExplanation,
		onRowToggled
	}: ResultTableProps = $props();

	let leftColumnCount = $derived(gridPage.leftColumnNames.length);
	let rightColumnCount = $derived(gridPage.rightColumnNames.length);
	let emptyMessage = $derived(searchText ? `No rows here match “${searchText}”.` : 'No rows here.');
</script>

<div
	class="rounded-card relative max-h-[70vh] overflow-auto bg-gray-900 shadow-xl ring-1 ring-gray-700 transition-opacity duration-200 {isLoading
		? 'opacity-60'
		: 'opacity-100'}"
>
	<table class="min-w-full border-separate border-spacing-0 text-left">
		<ResultTableHead
			{labels}
			leftColumnNames={gridPage.leftColumnNames}
			rightColumnNames={gridPage.rightColumnNames}
		/>
		<tbody>
			{#each gridPage.rows as gridRow (gridRow.rowKey)}
				{@const isExpanded = expandedRowKey === gridRow.rowKey}
				<ResultTableRow
					{gridRow}
					{leftColumnCount}
					{rightColumnCount}
					{isExpanded}
					highlightedExplanation={isExpanded ? highlightedExplanation : null}
					{onRowToggled}
				/>
			{:else}
				<tr>
					<td
						colspan={countTableColumns(leftColumnCount, rightColumnCount)}
						class="p-6 text-center text-sm text-gray-400">{emptyMessage}</td
					>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
