<script lang="ts">
	import { slide } from 'svelte/transition';
	import { isMotionReduced } from '../motion';
	import { isReassuringReason } from './resultTableStyles';

	type RowReasonsProps = { reasons: string[]; highlightedExplanation: string | null };

	let { reasons, highlightedExplanation }: RowReasonsProps = $props();

	const SLIDE_DURATION_IN_MILLISECONDS = 220;
	const HIGHLIGHTED_REASON_CLASS = 'bg-gray-950 text-white ring-2 ring-orange-400';
	const RESTING_REASON_CLASS = 'bg-gray-900 text-gray-200';
</script>

{#snippet reasonIcon(reason: string)}
	{@const isReassuring = isReassuringReason(reason)}
	<span class="shrink-0 font-bold {isReassuring ? 'text-green-400' : 'text-orange-400'}">
		{isReassuring ? '✓' : '!'}
	</span>
{/snippet}

<div
	class="sticky left-0 w-[min(100vw-2rem,56rem)] px-3 pt-1 pb-3"
	transition:slide={{ duration: isMotionReduced() ? 0 : SLIDE_DURATION_IN_MILLISECONDS }}
>
	<p class="mb-1.5 text-[11px] font-bold tracking-wider text-gray-400 uppercase">Why</p>
	<ul class="space-y-1.5">
		{#each reasons as reason (reason)}
			<li
				class="rounded-control flex gap-2 px-2 py-1.5 text-sm transition-colors duration-300 {highlightedExplanation ===
				reason
					? HIGHLIGHTED_REASON_CLASS
					: RESTING_REASON_CLASS}"
			>
				{@render reasonIcon(reason)}
				<span>{reason}</span>
			</li>
		{/each}
	</ul>
</div>
