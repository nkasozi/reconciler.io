<script lang="ts">
	import type { ActiveEndpointDrag } from './endpointDragController.svelte';
	import LinkArrow from './LinkArrow.svelte';
	import {
		buildCurvedLinkPath,
		findCurvePoint,
		placeLinkBadges,
		type LinkEndpoints,
		type ScreenPoint
	} from './linkGeometry';
	import type { RubberBand } from './linkerInteraction.svelte';
	import type { LinkSide, LinkView } from './linkerModel';

	type LinkArrowsLayerProps = {
		links: LinkView[];
		findLinkEndpoints: (link: LinkView) => LinkEndpoints | null;
		suggestedRuleIds: string[];
		selectedRuleIds: (string | null)[];
		activeDrag: ActiveEndpointDrag | null;
		rubberBand: RubberBand | null;
		onLinkClicked: (ruleId: string, clientPoint: ScreenPoint) => boolean;
		onEndpointGrabbed: (
			pointerEvent: PointerEvent,
			ruleId: string,
			movingSide: LinkSide
		) => boolean;
	};

	let {
		links,
		findLinkEndpoints,
		suggestedRuleIds,
		selectedRuleIds,
		activeDrag,
		rubberBand,
		onLinkClicked,
		onEndpointGrabbed
	}: LinkArrowsLayerProps = $props();

	const MIDDLE_OF_CURVE = 0.5;

	let endpointsByRuleId = $derived(collectMeasuredEndpoints());
	let badgePointsByRuleId = $derived(placeLinkBadges(endpointsByRuleId));

	function collectMeasuredEndpoints(): Record<string, LinkEndpoints> {
		const measuredEndpoints: Record<string, LinkEndpoints> = {};
		for (const link of links) {
			const linkEndpoints = findLinkEndpoints(link);
			if (linkEndpoints) measuredEndpoints[link.ruleId] = linkEndpoints;
		}
		return measuredEndpoints;
	}

	function findDraggedSide(ruleId: string): LinkSide | null {
		return activeDrag?.ruleId === ruleId ? activeDrag.movingSide : null;
	}

	// A moving link keeps its badge in the middle, so the badge does not jump around other links.
	function findBadgePoint(ruleId: string, { startPoint, endPoint }: LinkEndpoints): ScreenPoint {
		const isBeingDragged = findDraggedSide(ruleId) !== null;
		if (isBeingDragged) return findCurvePoint(startPoint, endPoint, MIDDLE_OF_CURVE);
		return badgePointsByRuleId[ruleId] ?? startPoint;
	}

	function buildRubberBandPath({ side, anchorPoint, pointerPoint }: RubberBand): string {
		return side === 'left'
			? buildCurvedLinkPath(anchorPoint, pointerPoint)
			: buildCurvedLinkPath(pointerPoint, anchorPoint);
	}
</script>

<svg class="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible">
	{#each links as link (link.ruleId)}
		{@const linkEndpoints = endpointsByRuleId[link.ruleId]}
		{#if linkEndpoints}
			{@const draggedSide = findDraggedSide(link.ruleId)}
			<LinkArrow
				{link}
				startPoint={linkEndpoints.startPoint}
				endPoint={linkEndpoints.endPoint}
				badgePoint={findBadgePoint(link.ruleId, linkEndpoints)}
				isSuggested={suggestedRuleIds.includes(link.ruleId)}
				isSelected={selectedRuleIds.includes(link.ruleId)}
				{draggedSide}
				isAnotherLinkBeingDragged={activeDrag !== null && draggedSide === null}
				{onLinkClicked}
				{onEndpointGrabbed}
			/>
		{/if}
	{/each}
	{#if rubberBand}
		<path
			d={buildRubberBandPath(rubberBand)}
			fill="none"
			stroke-width="3"
			stroke-dasharray="6 5"
			class="stroke-blue-400"
		/>
		<circle
			cx={rubberBand.pointerPoint.x}
			cy={rubberBand.pointerPoint.y}
			r="6"
			class="fill-blue-400"
		/>
	{/if}
</svg>
