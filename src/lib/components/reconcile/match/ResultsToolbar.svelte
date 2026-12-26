<script lang="ts">
	import ExcelReportButton from '../ExcelReportButton.svelte';
	import type { ResultsLayout } from './resultsLayout';

	type ResultsToolbarProps = {
		resultsLayout: ResultsLayout;
		activePileRowCount: number;
		onLayoutChosen: (resultsLayout: ResultsLayout) => boolean;
		onNextMatchRequested: (buttonElement: HTMLElement) => boolean;
		onExcelReportRequested: () => Promise<boolean>;
	};

	const LAYOUT_OPTIONS: { layout: ResultsLayout; layoutLabel: string }[] = [
		{ layout: 'cards', layoutLabel: 'Cards' },
		{ layout: 'table', layoutLabel: 'Spreadsheet' }
	];

	let {
		resultsLayout,
		activePileRowCount,
		onLayoutChosen,
		onNextMatchRequested,
		onExcelReportRequested
	}: ResultsToolbarProps = $props();

	function layoutTabClass(layout: ResultsLayout): string {
		return resultsLayout === layout
			? 'bg-blue-500 text-gray-900'
			: 'text-gray-300 hover:text-white';
	}
</script>

<div class="grid grid-cols-2 items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
	<div
		class="rounded-control col-span-2 inline-flex h-11 items-center justify-self-center bg-gray-800 p-1 md:col-span-1 md:justify-self-start"
		role="tablist"
		aria-label="How to show the rows"
	>
		{#each LAYOUT_OPTIONS as { layout, layoutLabel } (layout)}
			<button
				type="button"
				role="tab"
				aria-selected={resultsLayout === layout}
				onclick={() => onLayoutChosen(layout)}
				class="rounded-control h-9 px-3 text-sm font-bold transition-all duration-200 {layoutTabClass(
					layout
				)}"
			>
				{layoutLabel}
			</button>
		{/each}
	</div>

	<button
		type="button"
		disabled={activePileRowCount === 0}
		class="rounded-control h-11 bg-gray-800 px-2 text-sm font-bold whitespace-nowrap text-gray-200 transition-all duration-200 hover:bg-gray-700 active:scale-95 disabled:opacity-40 sm:px-5"
		onclick={(clickEvent) => onNextMatchRequested(clickEvent.currentTarget)}
	>
		Match these {activePileRowCount.toLocaleString()} with…
	</button>

	<div class="flex h-11 w-full md:w-auto md:justify-self-end">
		<ExcelReportButton onExportRequested={onExcelReportRequested} />
	</div>
</div>
