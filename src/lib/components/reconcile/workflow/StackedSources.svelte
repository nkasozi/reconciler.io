<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { StageInput, TableId } from '$lib/engine/workflowTypes';
	import { isMotionReduced } from '../motion';
	import { describeSourceOption, type InputSourceOption } from './inputSources';
	import { stackSource, unstackSource } from './stageInputEditing';

	type StackedSourcesProps = {
		stageInput: StageInput;
		sourceOptions: InputSourceOption[];
		onInputChanged: (updatedInput: StageInput) => boolean;
	};
	type SelectChangeEvent = Event & { currentTarget: HTMLSelectElement };

	let { stageInput, sourceOptions, onInputChanged }: StackedSourcesProps = $props();

	let stackedTableIds = $derived(stageInput.stackedTableIds ?? []);
	let stackableSourceOptions = $derived(sourceOptions.filter(canStack));

	function canStack({ tableId }: InputSourceOption): boolean {
		return tableId !== stageInput.tableId && !stackedTableIds.includes(tableId);
	}

	function describeStackedSource(stackedTableId: TableId): string {
		const stackedSource = sourceOptions.find(
			(sourceOption) => sourceOption.tableId === stackedTableId
		);
		return stackedSource ? describeSourceOption(stackedSource) : 'Missing source';
	}

	function addSource(tableIdToStack: TableId): boolean {
		if (tableIdToStack === '') return false;
		return onInputChanged(stackSource(stageInput, tableIdToStack));
	}

	function removeSource(stackedTableId: TableId): boolean {
		return onInputChanged(unstackSource(stageInput, stackedTableId));
	}

	function addChosenSource(changeEvent: SelectChangeEvent): boolean {
		const selectElement = changeEvent.currentTarget;
		const wasAdded = addSource(selectElement.value);

		// Back to the prompt, so the list is ready for another source.
		selectElement.value = '';
		return wasAdded;
	}
</script>

{#each stackedTableIds as stackedTableId (stackedTableId)}
	<div
		class="rounded-control mt-2 flex items-center gap-2 bg-gray-800 py-1.5 pr-1 pl-3 text-sm text-gray-200"
		transition:slide={{ duration: isMotionReduced() ? 0 : 250 }}
	>
		<span class="font-bold text-green-400">+</span>
		<span class="min-w-0 flex-1 truncate">{describeStackedSource(stackedTableId)}</span>
		<button
			type="button"
			class="rounded-control px-2 text-gray-400 transition hover:bg-red-400 hover:text-gray-900 active:scale-90"
			aria-label="Remove this source"
			onclick={() => removeSource(stackedTableId)}
		>
			×
		</button>
	</div>
{/each}

{#if stackableSourceOptions.length > 0}
	<select
		class="rounded-control mt-2 w-full border-dashed border-gray-600 bg-gray-800 text-xs text-gray-400 focus:border-green-500 focus:ring-green-500"
		value=""
		onchange={addChosenSource}
	>
		<option value="">＋ Combine with another source…</option>
		{#each stackableSourceOptions as sourceOption (sourceOption.tableId)}
			<option value={sourceOption.tableId}>{describeSourceOption(sourceOption)}</option>
		{/each}
	</select>
{/if}
