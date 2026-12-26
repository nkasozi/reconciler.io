<script lang="ts">
	import { flip } from 'svelte/animate';
	import type { MatchInsight } from '$lib/engine/insights/insightTypes';
	import { collapseAway, isMotionReduced, popIn, staggerDelay } from '../motion';
	import { buildInsightKey, wordInsight } from './insightWording';

	type InsightCardsProps = {
		insights: MatchInsight[];
		onInsightAccepted: (insight: MatchInsight) => boolean;
		onReviewRequested: () => boolean;
	};

	let { insights, onInsightAccepted, onReviewRequested }: InsightCardsProps = $props();

	function actOnInsight(insight: MatchInsight): boolean {
		const { opensReview } = wordInsight(insight);
		return opensReview ? onReviewRequested() : onInsightAccepted(insight);
	}
</script>

{#if insights.length > 0}
	<div class="flex flex-col justify-center gap-3 md:flex-row md:flex-wrap">
		{#each insights as insight, insightPosition (buildInsightKey(insight))}
			{@const { insightText, actionLabel } = wordInsight(insight)}
			<div
				class="rounded-card flex items-center gap-3 bg-gray-800 p-2 pl-3 text-sm text-gray-200 ring-1 ring-orange-400"
				in:popIn={{ delay: staggerDelay(insightPosition, 250) }}
				out:collapseAway
				animate:flip={{ duration: isMotionReduced() ? 0 : 300 }}
			>
				<span class="min-w-0 flex-1">{insightText}</span>
				<button
					type="button"
					class="rounded-control shrink-0 bg-orange-400 px-3 py-1.5 font-bold text-gray-900 transition-all duration-200 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-orange-300 active:scale-95"
					onclick={() => actOnInsight(insight)}
				>
					{actionLabel}
				</button>
			</div>
		{/each}
	</div>
{/if}
