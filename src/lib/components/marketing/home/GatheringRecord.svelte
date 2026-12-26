<script lang="ts">
	import type { GatheringRow, GatheringStage, ScatteredPosition } from './gatheringRecords';

	type GatheringRecordProps = { row: GatheringRow; stage: GatheringStage };

	let { row, stage }: GatheringRecordProps = $props();
	let isProblem = $derived(row.verdict !== 'agrees');
	let isBeingChased = $derived(isProblem && stage === 'chase');

	function describeStart(start: ScatteredPosition): string {
		return `--start-x: ${start.x * 100}vw; --start-y: ${start.y * 100}vh; --start-turn: ${start.turnInDegrees}deg`;
	}
</script>

{#snippet record(fileLetter: string, amount: string)}
	<span
		class="rounded-control bg-brand-ink flex h-6 w-6 shrink-0 items-center justify-center text-xs font-extrabold text-white"
	>
		{fileLetter}
	</span>
	<span class="flex-1 text-base font-extrabold tabular-nums sm:text-2xl">{amount}</span>
{/snippet}

<li
	class="row text-brand-ink relative grid grid-cols-2 gap-1"
	class:is-problem={isProblem}
	class:is-settled={!isProblem}
>
	<span
		class="scattered rounded-l-card flex h-11 items-center gap-2 bg-white px-2 max-sm:text-left sm:h-14 sm:px-4"
		style={describeStart(row.leftStart)}
	>
		{@render record('A', row.leftAmount)}
	</span>
	{#if row.rightAmount}
		<span
			class="scattered rounded-r-card bg-brand-mist flex h-11 flex-row-reverse items-center gap-2 px-2 max-sm:text-right sm:h-14 sm:px-4"
			style={describeStart(row.rightStart)}
		>
			{@render record('B', row.rightAmount)}
		</span>
	{:else}
		<span class="gap rounded-r-card border-brand-ink h-11 border-2 border-dashed sm:h-14"></span>
	{/if}

	{#if isProblem}
		<span class="absolute inset-0 flex items-center justify-center">
			<span
				class="explanation rounded-control bg-brand-ink px-3 py-1.5 text-sm font-extrabold text-white sm:text-lg"
				class:is-shown={isBeingChased}
			>
				{row.explanation}
			</span>
		</span>
	{/if}
</li>

<style>
	.scattered {
		box-shadow: 0 6px 18px rgb(23 10 61 / 0.28);
		transform: translate(
				calc(var(--start-x) * (1 - var(--gathered))),
				calc(var(--start-y) * (1 - var(--gathered)))
			)
			rotate(calc(var(--start-turn) * (1 - var(--gathered))));
	}
	.gap {
		opacity: var(--gathered);
	}
	.is-settled {
		opacity: calc(1 - 0.6 * var(--chased));
		transform: scale(calc(1 - 0.08 * var(--chased)));
	}
	.is-problem {
		z-index: 1;
		transform: scale(calc(1 + 0.08 * var(--chased)));
	}
	.explanation {
		opacity: 0;
		transform: scale(0) rotate(-20deg);
		transition:
			transform 0.5s var(--ease-spring),
			opacity 0.2s;
	}
	.explanation.is-shown {
		opacity: 1;
		transform: none;
	}
</style>
