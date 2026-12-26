<script lang="ts">
	import { listLinks, type LinkView } from '../linker/linkerModel';
	import type { StageState } from '../workflow/workflowModel';
	import { describeLinkBriefly } from './matchWording';

	type MatchSentenceProps = {
		stage: StageState;
		isShowingLinks: boolean;
		onLinksToggled: () => boolean;
	};

	const CHIP_CLASS_BY_ROLE: Record<LinkView['role'], string> = {
		pair: 'bg-green-500 hover:bg-green-600',
		check: 'bg-blue-500 hover:bg-blue-600'
	};

	let { stage, isShowingLinks, onLinksToggled }: MatchSentenceProps = $props();

	let links = $derived(listLinks(stage.plan));
	let pairLinks = $derived(links.filter((link) => link.role === 'pair'));
	let checkLinks = $derived(links.filter((link) => link.role === 'check'));
	let areColumnsKnown = $derived(stage.leftOverview !== null && stage.rightOverview !== null);
	let canDescribeLinks = $derived(pairLinks.length > 0 && areColumnsKnown);

	function describeLink(link: LinkView): string {
		if (!stage.leftOverview || !stage.rightOverview) return '';
		return describeLinkBriefly(link, stage.leftOverview, stage.rightOverview);
	}
</script>

{#snippet linkChip(link: LinkView)}
	<button
		type="button"
		onclick={onLinksToggled}
		title="Change this link"
		class="rounded-control max-w-full truncate px-2 py-0.5 font-bold text-gray-900 transition-all duration-200 ease-[var(--ease-spring)] hover:-translate-y-0.5 active:scale-95 {CHIP_CLASS_BY_ROLE[
			link.role
		]}"
	>
		{describeLink(link)}
	</button>
{/snippet}

<p class="flex flex-wrap items-center justify-center gap-1.5 text-sm text-gray-300">
	{#if canDescribeLinks}
		<span>Paired by</span>
		{#each pairLinks as link (link.ruleId)}
			{@render linkChip(link)}
		{/each}
		{#if checkLinks.length > 0}
			<span>and checked</span>
			{#each checkLinks as link (link.ruleId)}
				{@render linkChip(link)}
			{/each}
		{/if}
	{:else}
		<span>We need one link to pair the rows.</span>
	{/if}

	<button
		type="button"
		aria-expanded={isShowingLinks}
		onclick={onLinksToggled}
		class="rounded-control px-2 py-0.5 font-bold text-blue-300 underline decoration-2 underline-offset-4 transition-colors hover:text-white"
	>
		{isShowingLinks ? 'Hide links' : 'Change'}
	</button>
</p>
