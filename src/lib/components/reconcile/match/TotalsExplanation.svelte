<script lang="ts">
	import type { ReconciliationSummary } from '$lib/engine/types';
	import AnimatedNumber from '../AnimatedNumber.svelte';
	import { chooseByCount } from '../countWording';

	type TotalsExplanationProps = { summary: ReconciliationSummary };

	let { summary }: TotalsExplanationProps = $props();

	// Rounded to cents, so floating point dust never reads as a difference.
	let totalsDifference = $derived(
		Math.round((summary.leftTotals.amountTotal - summary.rightTotals.amountTotal) * 100) / 100
	);
	let duplicateCount = $derived(summary.duplicateKeyCountLeft + summary.duplicateKeyCountRight);
	let duplicateText = $derived(
		`${duplicateCount.toLocaleString()} repeated ${chooseByCount(duplicateCount, 'reference was', 'references were')} paired one to one with the closest row.`
	);
</script>

<p class="text-center text-sm text-balance text-gray-300">
	{#if totalsDifference === 0}
		The totals agree.
	{:else}
		The totals differ by
		<strong class="text-white"
			><AnimatedNumber targetValue={Math.abs(totalsDifference)} displayStyle="amount" /></strong
		>.
	{/if}

	{#if summary.unexplainedDifference !== 0}
		<span class="text-orange-300">
			Some of that isn't explained below: a few amounts may be blank or not numbers.
		</span>
	{:else if totalsDifference !== 0}
		<span class="text-green-400">Every bit of it is explained below.</span>
	{/if}

	{#if duplicateCount > 0}
		<span class="text-orange-300">{duplicateText}</span>
	{/if}
</p>
