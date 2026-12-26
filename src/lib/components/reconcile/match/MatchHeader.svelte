<script lang="ts">
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import { computeMatchedPercent } from '../resultTotals';
	import type { StageState } from '../workflow/workflowModel';
	import MatchSentence from './MatchSentence.svelte';
	import { describeMatchHeadline } from './matchWording';
	import Scoreboard from './Scoreboard.svelte';

	type MatchHeaderProps = {
		stage: StageState;
		labels: TableLabels;
		isRunning: boolean;
		isShowingLinks: boolean;
		onLinksToggled: () => boolean;
	};

	let { stage, labels, isRunning, isShowingLinks, onLinksToggled }: MatchHeaderProps = $props();

	let runSummary = $derived(stage.runSummary);
	let headline = $derived(describeMatchHeadline(runSummary?.categoryCounts ?? null, labels));
</script>

<header class="space-y-4 pt-2">
	{#if runSummary}
		<Scoreboard
			summary={runSummary.summary}
			{labels}
			matchedPercent={computeMatchedPercent(runSummary.categoryCounts)}
			{isRunning}
		/>
	{/if}
	<h2 class="text-center text-2xl leading-tight font-extrabold text-balance text-white sm:text-3xl">
		{headline}
	</h2>
	<MatchSentence {stage} {isShowingLinks} {onLinksToggled} />
</header>
