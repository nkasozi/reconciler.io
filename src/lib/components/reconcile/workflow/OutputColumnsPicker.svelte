<script lang="ts">
	import { slide } from 'svelte/transition';
	import { buildDefaultOutputColumns } from '$lib/engine/stages/outputColumns';
	import type { OutputColumn, TableLabels } from '$lib/engine/workflowTypes';
	import type { TableOverview } from '$lib/ports/matchingEngine';
	import { isMotionReduced, riseIn } from '../motion';
	import { toggleOutputColumn } from './outputColumnChoices';

	type OutputColumnsPickerProps = {
		stageNumber: number;
		leftOverview: TableOverview;
		rightOverview: TableOverview;
		labels: TableLabels;
		chosenOutputColumns: OutputColumn[] | null;
		onOutputColumnsChanged: (updatedOutputColumns: OutputColumn[]) => boolean;
	};

	const SWITCHED_OFF_CHIP_CLASS = 'bg-gray-900 text-gray-400 line-through hover:bg-gray-700';
	const CHIP_CLASS_BY_SIDE: Record<OutputColumn['sourceSide'], string> = {
		result: 'bg-green-500 text-gray-900',
		left: 'bg-blue-500 text-gray-900',
		right: 'bg-red-400 text-gray-900'
	};

	let {
		stageNumber,
		leftOverview,
		rightOverview,
		labels,
		chosenOutputColumns,
		onOutputColumnsChanged
	}: OutputColumnsPickerProps = $props();

	let isOpen = $state(false);

	let availableOutputColumns = $derived(
		buildDefaultOutputColumns(leftOverview, rightOverview, labels, stageNumber)
	);
	let keptOutputColumns = $derived(chosenOutputColumns ?? availableOutputColumns);
	let chosenOutputNames = $derived(
		new Set(keptOutputColumns.map((outputColumn) => outputColumn.outputName))
	);

	function toggleOpen(): boolean {
		isOpen = !isOpen;
		return isOpen;
	}

	function toggleColumn(outputName: string): boolean {
		return onOutputColumnsChanged(
			toggleOutputColumn(availableOutputColumns, chosenOutputNames, outputName)
		);
	}

	function chipClass(outputColumn: OutputColumn): string {
		const isChosen = chosenOutputNames.has(outputColumn.outputName);
		return isChosen ? CHIP_CLASS_BY_SIDE[outputColumn.sourceSide] : SWITCHED_OFF_CHIP_CLASS;
	}
</script>

<section class="rounded-card mt-4 bg-gray-800 p-4 shadow-xl" in:riseIn={{ delay: 260 }}>
	<button
		type="button"
		class="relative flex w-full items-center justify-center gap-3 px-10 text-center"
		onclick={toggleOpen}
	>
		<span>
			<span class="block text-base font-bold text-white">Columns to carry into the next match</span>
			<span class="block text-sm text-gray-400">
				{chosenOutputNames.size} of {availableOutputColumns.length} kept. Switch off the ones you don't
				need.
			</span>
		</span>
		<span
			class="rounded-control absolute right-0 flex h-7 w-7 shrink-0 items-center justify-center bg-blue-500 text-gray-900 transition-transform duration-300 ease-[var(--ease-spring)] {isOpen
				? 'rotate-90'
				: ''}"
		>
			›
		</span>
	</button>

	{#if isOpen}
		<div
			class="mt-4 flex flex-wrap justify-center gap-2"
			transition:slide={{ duration: isMotionReduced() ? 0 : 320 }}
		>
			{#each availableOutputColumns as outputColumn (outputColumn.outputName)}
				<button
					type="button"
					onclick={() => toggleColumn(outputColumn.outputName)}
					class="rounded-control px-2.5 py-1 text-xs font-semibold transition-all duration-200 ease-[var(--ease-spring)] active:scale-90 {chipClass(
						outputColumn
					)}"
				>
					{outputColumn.outputName}
				</button>
			{/each}
		</div>
	{/if}
</section>
