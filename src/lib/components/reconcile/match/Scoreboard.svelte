<script lang="ts">
	import type { ReconciliationSummary } from '$lib/engine/types';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import AnimatedNumber from '../AnimatedNumber.svelte';
	import ScoreRing from './ScoreRing.svelte';
	import TotalsExplanation from './TotalsExplanation.svelte';

	type ScoreboardProps = {
		summary: ReconciliationSummary;
		labels: TableLabels;
		matchedPercent: number;
		isRunning: boolean;
	};

	let { summary, labels, matchedPercent, isRunning }: ScoreboardProps = $props();

	let sides = $derived([
		{
			sideKey: 'left',
			sideLabel: labels.leftLabel,
			sideTotals: summary.leftTotals,
			alignClass: 'text-right',
			colorClass: 'bg-blue-500'
		},
		{
			sideKey: 'right',
			sideLabel: labels.rightLabel,
			sideTotals: summary.rightTotals,
			alignClass: 'col-start-3 text-left',
			colorClass: 'bg-red-400'
		}
	]);
</script>

<div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 sm:gap-x-8">
	{#each sides as side (side.sideKey)}
		<div class="row-start-1 min-w-0 {side.alignClass}">
			<p class="truncate text-sm font-semibold text-gray-300" title={side.sideLabel}>
				{side.sideLabel}
			</p>
			<p
				class="truncate text-sm leading-tight font-extrabold text-white min-[400px]:text-base sm:text-2xl"
			>
				{#if summary.hasAmountRule}
					<AnimatedNumber targetValue={side.sideTotals.amountTotal} displayStyle="amount" />
				{:else}
					<AnimatedNumber targetValue={side.sideTotals.rowCount} /> rows
				{/if}
			</p>
			<span class="rounded-control mt-2 block h-1 {side.colorClass}"></span>
		</div>
	{/each}
	<div class="col-start-2 row-start-1">
		<ScoreRing {matchedPercent} {isRunning} />
	</div>
</div>

{#if summary.hasAmountRule}
	<TotalsExplanation {summary} />
{/if}
