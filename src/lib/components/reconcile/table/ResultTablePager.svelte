<script lang="ts">
	import { countPages } from './resultPaging';

	type ResultTablePagerProps = {
		totalRowCount: number;
		pageNumber: number;
		onPageChosen: (pageNumber: number) => boolean;
	};

	let { totalRowCount, pageNumber, onPageChosen }: ResultTablePagerProps = $props();

	let pageCount = $derived(countPages(totalRowCount));
	let isFirstPage = $derived(pageNumber === 0);
	let isLastPage = $derived(pageNumber >= pageCount - 1);
	let rowCountText = $derived(
		`${totalRowCount.toLocaleString()} ${totalRowCount === 1 ? 'row' : 'rows'}`
	);
</script>

{#snippet pageButton(arrow: string, isDisabled: boolean, targetPageNumber: number)}
	<button
		type="button"
		class="rounded-control bg-gray-800 px-3 py-1.5 font-bold text-gray-200 transition hover:bg-gray-700 active:scale-95 disabled:opacity-40"
		disabled={isDisabled}
		onclick={() => onPageChosen(targetPageNumber)}
	>
		{arrow}
	</button>
{/snippet}

<div class="flex items-center justify-center gap-6 text-sm text-gray-400">
	<span>{rowCountText}</span>
	{#if pageCount > 1}
		<span class="flex items-center gap-2">
			{@render pageButton('←', isFirstPage, pageNumber - 1)}
			Page {pageNumber + 1} of {pageCount}
			{@render pageButton('→', isLastPage, pageNumber + 1)}
		</span>
	{/if}
</div>
