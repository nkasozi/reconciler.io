<script lang="ts">
	import { slide } from 'svelte/transition';
	import { ROW_FILTER_LABELS, type RowFilter, type StageInput } from '$lib/engine/workflowTypes';
	import { isMotionReduced } from '../motion';
	import AddUpPicker from './AddUpPicker.svelte';
	import { describeSourceOption, type InputSourceOption } from './inputSources';
	import StackedSources from './StackedSources.svelte';
	import { chooseSource, setAddingUp } from './stageInputEditing';

	type StageInputPickerProps = {
		sideTitle: string;
		stageInput: StageInput;
		sourceOptions: InputSourceOption[];
		accentClass: string;
		onInputChanged: (updatedInput: StageInput) => boolean;
	};
	type SelectChangeEvent = Event & { currentTarget: HTMLSelectElement };
	type CheckboxChangeEvent = Event & { currentTarget: HTMLInputElement };

	const SELECT_CLASS =
		'w-full rounded-control border-gray-600 bg-gray-900 text-sm text-white focus:border-blue-400 focus:ring-blue-400';

	let { sideTitle, stageInput, sourceOptions, accentClass, onInputChanged }: StageInputPickerProps =
		$props();

	let chosenSource = $derived(
		sourceOptions.find((sourceOption) => sourceOption.tableId === stageInput.tableId)
	);

	function changeSource(changeEvent: SelectChangeEvent): boolean {
		return onInputChanged(chooseSource(stageInput, changeEvent.currentTarget.value));
	}

	function changeRowFilter(changeEvent: SelectChangeEvent): boolean {
		return onInputChanged({
			...stageInput,
			rowFilter: changeEvent.currentTarget.value as RowFilter
		});
	}

	function changeAddingUp(changeEvent: CheckboxChangeEvent): boolean {
		return onInputChanged(setAddingUp(stageInput, changeEvent.currentTarget.checked));
	}
</script>

<details class="group min-w-0">
	<summary
		class="rounded-control flex cursor-pointer list-none items-center justify-between gap-2 py-0.5 marker:hidden"
	>
		<span class="min-w-0 truncate text-sm font-bold {accentClass}">{sideTitle}</span>
		<span
			class="rounded-control shrink-0 bg-gray-700 px-2 py-1 text-xs font-bold text-gray-200 transition-colors group-open:bg-blue-500 group-open:text-gray-900 group-hover:bg-gray-600"
		>
			Rows & files
		</span>
	</summary>

	<div class="mt-3">
		<select class={SELECT_CLASS} value={stageInput.tableId} onchange={changeSource}>
			{#each sourceOptions as sourceOption (sourceOption.tableId)}
				<option value={sourceOption.tableId}>{describeSourceOption(sourceOption)}</option>
			{/each}
		</select>

		<StackedSources {stageInput} {sourceOptions} {onInputChanged} />

		{#if chosenSource?.isStepResult}
			<label
				class="mt-2 block text-xs text-gray-400"
				transition:slide={{ duration: isMotionReduced() ? 0 : 250 }}
			>
				Which rows?
				<select class={SELECT_CLASS} value={stageInput.rowFilter} onchange={changeRowFilter}>
					{#each Object.entries(ROW_FILTER_LABELS) as [rowFilter, rowFilterLabel] (rowFilter)}
						<option value={rowFilter}>{rowFilterLabel}</option>
					{/each}
				</select>
			</label>
		{/if}

		<label class="mt-3 flex items-center gap-2 text-sm text-gray-200">
			<input
				type="checkbox"
				class="rounded-control border-gray-600 bg-gray-800 text-green-500 focus:ring-green-500"
				checked={stageInput.summarize !== null}
				onchange={changeAddingUp}
			/>
			Add up rows first
			<span class="hidden text-xs text-gray-400 sm:inline">(e.g. daily totals)</span>
		</label>

		{#if stageInput.summarize}
			<AddUpPicker
				{stageInput}
				summarizeSpec={stageInput.summarize}
				columnNames={chosenSource?.overview?.columnNames ?? []}
				{onInputChanged}
			/>
		{/if}
	</div>
</details>
