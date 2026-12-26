<script lang="ts">
	import type { GridCell } from '$lib/engine/results/gridCells';
	import type { GridRow } from '$lib/engine/resultGrid';
	import {
		buildEmptyCells,
		countTableColumns,
		GRID_CELL_CLASSES,
		ROW_STATUS_CLASSES,
		ROW_STATUS_LABELS
	} from './resultTableStyles';
	import RowReasons from './RowReasons.svelte';

	type ResultTableRowProps = {
		gridRow: GridRow;
		leftColumnCount: number;
		rightColumnCount: number;
		isExpanded: boolean;
		highlightedExplanation: string | null;
		onRowToggled: (rowKey: string, explanationToHighlight: string | null) => boolean;
	};

	let {
		gridRow,
		leftColumnCount,
		rightColumnCount,
		isExpanded,
		highlightedExplanation,
		onRowToggled
	}: ResultTableRowProps = $props();

	let rowClass = $derived(isExpanded ? 'bg-gray-800' : 'hover:bg-gray-800');
	// The status cell stays put while the row scrolls under it, so it needs a background of its own.
	let statusCellClass = $derived(
		isExpanded ? 'bg-gray-800' : 'bg-gray-900 group-hover:bg-gray-800'
	);

	function clickCell(clickEvent: MouseEvent, gridCell: GridCell): boolean {
		if (gridCell.cellState === 'plain') return false;

		clickEvent.stopPropagation();
		const isAlreadyHighlighted = isExpanded && highlightedExplanation === gridCell.explanation;
		return onRowToggled(gridRow.rowKey, isAlreadyHighlighted ? null : gridCell.explanation);
	}
</script>

{#snippet cells(gridCells: GridCell[] | null, columnCount: number)}
	{#each gridCells ?? buildEmptyCells(columnCount) as gridCell, columnIndex (columnIndex)}
		<td
			class="max-w-56 truncate border-r border-gray-800 px-2 py-1.5 text-xs whitespace-nowrap {gridCells
				? GRID_CELL_CLASSES[gridCell.cellState]
				: 'bg-gray-950'}"
			title={gridCell.explanation || gridCell.cellText}
			onclick={(clickEvent) => clickCell(clickEvent, gridCell)}>{gridCell.cellText}</td
		>
	{/each}
{/snippet}

<tr
	class="group cursor-pointer border-b border-gray-800 transition-colors duration-150 {rowClass}"
	onclick={() => onRowToggled(gridRow.rowKey, null)}
>
	<td class="sticky left-0 z-10 border-r border-gray-700 px-2 py-1.5 {statusCellClass}">
		<span class="flex items-center gap-1.5">
			<span
				class="rounded-control inline-block px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap {ROW_STATUS_CLASSES[
					gridRow.rowStatus
				]}">{ROW_STATUS_LABELS[gridRow.rowStatus]}</span
			>
			<span
				class="text-xs text-gray-500 transition-transform duration-200 {isExpanded
					? 'rotate-90'
					: ''}"
				aria-hidden="true">›</span
			>
		</span>
	</td>
	<td
		class="border-r border-gray-800 bg-gray-950 px-2 py-1.5 text-right text-xs text-blue-300 tabular-nums"
		>{gridRow.leftRowNumber ?? ''}</td
	>
	{@render cells(gridRow.leftCells, leftColumnCount)}
	<td
		class="border-r border-l-4 border-r-gray-800 border-l-gray-600 bg-gray-950 px-2 py-1.5 text-right text-xs text-red-300 tabular-nums"
		>{gridRow.rightRowNumber ?? ''}</td
	>
	{@render cells(gridRow.rightCells, rightColumnCount)}
</tr>
{#if isExpanded}
	<tr class="bg-gray-800">
		<td colspan={countTableColumns(leftColumnCount, rightColumnCount)} class="p-0">
			<RowReasons reasons={gridRow.reasons} {highlightedExplanation} />
		</td>
	</tr>
{/if}
