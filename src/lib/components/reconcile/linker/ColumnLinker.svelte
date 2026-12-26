<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { buildColumnOptions } from '$lib/engine/planEditing';
	import type { MatchPlan } from '$lib/engine/types';
	import type { TableOverview } from '$lib/ports/matchingEngine';
	import ColumnChipList from './ColumnChipList.svelte';
	import LinkActionPopover from './LinkActionPopover.svelte';
	import LinkArrowsLayer from './LinkArrowsLayer.svelte';
	import { createLinkerInteraction } from './linkerInteraction.svelte';
	import { describeLinkColumns, findLink, listLinks } from './linkerModel';
	import LinkSettingsPanel from './LinkSettingsPanel.svelte';
	import type { RequestPartnerScores } from './partnerScores.svelte';

	type ColumnLinkerProps = {
		plan: MatchPlan;
		leftOverview: TableOverview;
		rightOverview: TableOverview;
		leftLabel: string;
		rightLabel: string;
		suggestedRuleIds: string[];
		onPlanChanged: (updatedPlan: MatchPlan) => boolean;
		onRuleConfirmed: (ruleId: string) => boolean;
		requestPartnerScores: RequestPartnerScores;
		leftHeader: Snippet;
		rightHeader: Snippet;
	};

	let {
		plan,
		leftOverview,
		rightOverview,
		leftLabel,
		rightLabel,
		suggestedRuleIds,
		onPlanChanged,
		onRuleConfirmed,
		requestPartnerScores,
		leftHeader,
		rightHeader
	}: ColumnLinkerProps = $props();

	// The right column starts a beat after the left one, so the two do not rise as one block.
	const RIGHT_COLUMN_ENTRANCE_DELAY_IN_MILLISECONDS = 80;

	let containerElement: HTMLElement | undefined = $state();
	let links = $derived(listLinks(plan));

	const linkerInteraction = createLinkerInteraction({
		getPlan: () => plan,
		getLinks: () => links,
		getLeftOverview: () => leftOverview,
		getColumnOptions: (side) => (side === 'left' ? leftColumnOptions : rightColumnOptions),
		getContainerElement: () => containerElement,
		onPlanChanged: (updatedPlan) => onPlanChanged(updatedPlan),
		onRuleConfirmed: (ruleId) => onRuleConfirmed(ruleId),
		requestPartnerScores: (side, encodedValue, partnerValues) =>
			requestPartnerScores(side, encodedValue, partnerValues)
	});
	const { anchorTracker, linkEditor, chipLinking, endpointDrag, partnerScores } = linkerInteraction;

	let leftColumnOptions = $derived(buildColumnOptions(leftOverview));
	let rightColumnOptions = $derived(buildColumnOptions(rightOverview));
	let chipLists = $derived([
		{
			side: 'left' as const,
			tableLabel: leftLabel,
			overview: leftOverview,
			columnOptions: leftColumnOptions,
			header: leftHeader,
			entranceDelay: 0
		},
		{
			side: 'right' as const,
			tableLabel: rightLabel,
			overview: rightOverview,
			columnOptions: rightColumnOptions,
			header: rightHeader,
			entranceDelay: RIGHT_COLUMN_ENTRANCE_DELAY_IN_MILLISECONDS
		}
	]);

	let popoverLink = $derived(findLink(links, linkEditor.popover?.ruleId));
	let settingsLink = $derived(findLink(links, linkEditor.settingsRuleId));

	onMount(() => anchorTracker.watchContainerSize());

	// Adding a link or a column can change the height of the chips, which moves every anchor.
	$effect(() => {
		void links.length;
		void leftColumnOptions.length;
		return anchorTracker.remeasureAfterLayoutSettles();
	});
</script>

<svelte:window
	onkeydown={linkerInteraction.handleShortcutKeys}
	onpointerdown={linkerInteraction.closePopoverWhenPressingElsewhere}
/>

<div
	bind:this={containerElement}
	class="relative grid grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)]"
>
	{#each chipLists as chipList (chipList.side)}
		<ColumnChipList
			{...chipList}
			{links}
			isTargetHighlighted={linkerInteraction.highlightedSide === chipList.side}
			partnerScoreByValue={partnerScores.scoreByValue}
			isColumnArmed={linkerInteraction.isColumnArmed}
			registerChip={anchorTracker.registerChip}
			onChipPointerDown={chipLinking.startChipDrag}
			onChipActivated={chipLinking.activateChip}
		/>
	{/each}

	<LinkArrowsLayer
		{links}
		findLinkEndpoints={linkerInteraction.findLinkEndpoints}
		{suggestedRuleIds}
		selectedRuleIds={[linkEditor.popover?.ruleId ?? null, linkEditor.settingsRuleId]}
		activeDrag={endpointDrag.activeDrag}
		rubberBand={linkerInteraction.rubberBand}
		onLinkClicked={linkerInteraction.togglePopover}
		onEndpointGrabbed={endpointDrag.startEndpointDrag}
	/>

	{#if linkEditor.popover && popoverLink}
		{#key popoverLink.ruleId}
			<LinkActionPopover
				link={popoverLink}
				linkTitle={describeLinkColumns(popoverLink, leftOverview, rightOverview)}
				anchorPoint={linkEditor.popover.anchorPoint}
				containerWidth={anchorTracker.containerWidth}
				isSuggested={suggestedRuleIds.includes(popoverLink.ruleId)}
				onUnlinked={linkEditor.unlink}
				onRoleChanged={linkEditor.changeRole}
				onKept={linkEditor.keepSuggestion}
				onSettingsOpened={linkEditor.openSettings}
			/>
		{/key}
	{/if}
</div>

{#if settingsLink}
	{#key settingsLink.ruleId}
		<LinkSettingsPanel
			link={settingsLink}
			linkTitle={describeLinkColumns(settingsLink, leftOverview, rightOverview)}
			onRoleChanged={linkEditor.changeRole}
			onRuleChanged={linkEditor.changeRule}
			onRemoved={linkEditor.unlink}
			onClosed={linkEditor.closeSettings}
		/>
	{/key}
{/if}
