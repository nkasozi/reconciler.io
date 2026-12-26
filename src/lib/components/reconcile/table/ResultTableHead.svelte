<script lang="ts">
	import type { TableLabels } from '$lib/engine/workflowTypes';

	type ResultTableHeadProps = {
		labels: TableLabels;
		leftColumnNames: string[];
		rightColumnNames: string[];
	};

	let { labels, leftColumnNames, rightColumnNames }: ResultTableHeadProps = $props();
</script>

{#snippet columnNameCells(columnNames: string[])}
	{#each columnNames as columnName, columnIndex (columnIndex)}
		<th
			class="border-r border-b border-gray-700 bg-gray-950 px-2 py-1.5 text-xs font-bold whitespace-nowrap text-gray-200"
			>{columnName}</th
		>
	{/each}
{/snippet}

<!-- Each table's span is one wider than its columns, because it also covers the row numbers. -->
<thead class="sticky top-0 z-20">
	<tr>
		<th
			rowspan="2"
			class="sticky left-0 z-30 border-r border-b border-gray-700 bg-gray-950 px-2 py-2 text-[11px] font-bold tracking-wider text-gray-400 uppercase"
			>Status</th
		>
		<th
			colspan={leftColumnNames.length + 1}
			class="border-b border-gray-700 bg-blue-500 px-2 py-1 text-xs font-extrabold text-gray-900"
			>{labels.leftLabel}</th
		>
		<th
			colspan={rightColumnNames.length + 1}
			class="border-b border-l-4 border-gray-700 border-l-gray-600 bg-red-400 px-2 py-1 text-xs font-extrabold text-gray-900"
			>{labels.rightLabel}</th
		>
	</tr>
	<tr>
		<th
			class="border-r border-b border-gray-700 bg-gray-950 px-2 py-1.5 text-right text-[11px] text-blue-300"
			>Row</th
		>
		{@render columnNameCells(leftColumnNames)}
		<th
			class="border-r border-b border-l-4 border-gray-700 border-l-gray-600 bg-gray-950 px-2 py-1.5 text-right text-[11px] text-red-300"
			>Row</th
		>
		{@render columnNameCells(rightColumnNames)}
	</tr>
</thead>
