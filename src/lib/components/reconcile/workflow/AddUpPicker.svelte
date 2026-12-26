<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { StageInput, SummarizeSpec } from '$lib/engine/workflowTypes';
	import { isMotionReduced } from '../motion';
	import { toggleGroupColumn, toggleSumColumn } from './stageInputEditing';

	type AddUpPickerProps = {
		stageInput: StageInput;
		summarizeSpec: SummarizeSpec;
		columnNames: string[];
		onInputChanged: (updatedInput: StageInput) => boolean;
	};

	const COLUMN_CHIP_CLASS =
		'rounded-control px-2 py-1 text-xs font-semibold transition-all duration-200 active:scale-90';
	const UNCHOSEN_CHIP_CLASS = 'bg-gray-800 text-gray-300 hover:bg-gray-700';

	let { stageInput, summarizeSpec, columnNames, onInputChanged }: AddUpPickerProps = $props();

	function isGroupedBy(columnIndex: number): boolean {
		return summarizeSpec.groupByColumnIndexes.includes(columnIndex);
	}

	function groupChipClass(columnIndex: number): string {
		return isGroupedBy(columnIndex) ? 'bg-green-500 text-gray-900' : UNCHOSEN_CHIP_CLASS;
	}

	function sumChipClass(columnIndex: number): string {
		const isAddedUp = summarizeSpec.sumColumnIndexes.includes(columnIndex);
		return isAddedUp ? 'bg-blue-500 text-gray-900' : UNCHOSEN_CHIP_CLASS;
	}

	function changeGroupColumn(columnIndex: number): boolean {
		return onInputChanged(toggleGroupColumn(stageInput, columnIndex));
	}

	function changeSumColumn(columnIndex: number): boolean {
		return onInputChanged(toggleSumColumn(stageInput, columnIndex));
	}
</script>

<div class="mt-2 space-y-2" transition:slide={{ duration: isMotionReduced() ? 0 : 300 }}>
	<p class="text-xs text-gray-400">One row per…</p>
	<div class="flex flex-wrap gap-1.5">
		{#each columnNames as columnName, columnIndex (columnIndex)}
			<button
				type="button"
				onclick={() => changeGroupColumn(columnIndex)}
				class="{COLUMN_CHIP_CLASS} {groupChipClass(columnIndex)}"
			>
				{columnName}
			</button>
		{/each}
	</div>

	<p class="text-xs text-gray-400">…adding up</p>
	<div class="flex flex-wrap gap-1.5">
		{#each columnNames as columnName, columnIndex (columnIndex)}
			{#if !isGroupedBy(columnIndex)}
				<button
					type="button"
					onclick={() => changeSumColumn(columnIndex)}
					class="{COLUMN_CHIP_CLASS} {sumChipClass(columnIndex)}"
				>
					Σ {columnName}
				</button>
			{/if}
		{/each}
	</div>
</div>
