<script lang="ts">
	type ResultPagerProps = {
		pageNumber: number;
		pageCount: number;
		onPageChosen: (pageNumber: number) => boolean;
	};

	const PAGE_BUTTON_CLASS =
		'rounded-control bg-gray-800 px-4 py-2 font-semibold text-white transition hover:bg-gray-700 active:scale-95 disabled:opacity-40';

	let { pageNumber, pageCount, onPageChosen }: ResultPagerProps = $props();

	// Pages are counted from zero, but people count from one.
	let shownPageNumber = $derived(pageNumber + 1);

	function showPreviousPage(): boolean {
		return onPageChosen(pageNumber - 1);
	}

	function showNextPage(): boolean {
		return onPageChosen(pageNumber + 1);
	}
</script>

<nav class="mt-5 flex items-center justify-center gap-3 text-sm" aria-label="Pages">
	<button
		type="button"
		class={PAGE_BUTTON_CLASS}
		disabled={pageNumber === 0}
		onclick={showPreviousPage}
	>
		← Previous
	</button>
	<span class="text-gray-400 tabular-nums">
		Page {shownPageNumber} of {pageCount.toLocaleString()}
	</span>
	<button
		type="button"
		class={PAGE_BUTTON_CLASS}
		disabled={shownPageNumber >= pageCount}
		onclick={showNextPage}
	>
		Next →
	</button>
</nav>
