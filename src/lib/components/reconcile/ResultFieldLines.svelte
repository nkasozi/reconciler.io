<script lang="ts">
	import type { ResultFieldLine } from '$lib/engine/results/resultItems';
	import { describeVerdict } from './resultCardWording';

	type ResultFieldLinesProps = {
		fieldLines: ResultFieldLine[];
		hasBothSides: boolean;
	};

	const EMPTY_VALUE_TEXT = 'Empty';

	let { fieldLines, hasBothSides }: ResultFieldLinesProps = $props();

	function valueColorClass({ isMatch }: ResultFieldLine): string {
		return isMatch ? 'text-gray-100' : 'text-orange-300';
	}

	function verdictColorClass({ isMatch }: ResultFieldLine): string {
		return isMatch ? 'text-green-400' : 'bg-orange-400 text-gray-900';
	}
</script>

{#if hasBothSides}
	<dl class="mt-4 space-y-3">
		{#each fieldLines as fieldLine, fieldLinePosition (fieldLinePosition)}
			<div
				class="grid grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)] items-center gap-x-2 sm:grid-cols-[minmax(0,1fr)_11rem_minmax(0,1fr)] sm:gap-x-6"
			>
				<dd
					class="text-right text-[0.8rem] font-bold break-words tabular-nums sm:text-base {valueColorClass(
						fieldLine
					)}"
				>
					{fieldLine.leftValue || EMPTY_VALUE_TEXT}
				</dd>
				<dt class="text-center text-xs leading-tight text-balance text-gray-400">
					{fieldLine.fieldLabel.replace('↔', '⇄')}
					<span
						class="rounded-control mx-auto mt-1 block w-fit px-2 py-0.5 font-bold {verdictColorClass(
							fieldLine
						)}"
					>
						{describeVerdict(fieldLine)}
					</span>
				</dt>
				<dd
					class="text-left text-[0.8rem] font-bold break-words tabular-nums sm:text-base {valueColorClass(
						fieldLine
					)}"
				>
					{fieldLine.rightValue || EMPTY_VALUE_TEXT}
				</dd>
			</div>
		{/each}
	</dl>
{:else}
	<dl class="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-3">
		{#each fieldLines as fieldLine, fieldLinePosition (fieldLinePosition)}
			<div class="flex max-w-full flex-col items-center text-center">
				<dt class="text-xs text-gray-400">{fieldLine.fieldLabel}</dt>
				<dd class="mt-0.5 max-w-full text-sm font-semibold break-words text-gray-100 tabular-nums">
					{fieldLine.leftValue || EMPTY_VALUE_TEXT}
				</dd>
			</div>
		{/each}
	</dl>
{/if}
