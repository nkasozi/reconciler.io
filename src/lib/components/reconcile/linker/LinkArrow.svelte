<script lang="ts">
	import { cubicIn, cubicOut } from 'svelte/easing';
	import { draw } from 'svelte/transition';
	import { isMotionReduced } from '../motion';
	import { LINK_ROLE_STYLES } from './linkArrowStyles';
	import LinkBadge from './LinkBadge.svelte';
	import LinkEndpointHandle from './LinkEndpointHandle.svelte';
	import { buildCurvedLinkPath, type ScreenPoint } from './linkGeometry';
	import type { LinkSide, LinkView } from './linkerModel';

	type LinkArrowProps = {
		link: LinkView;
		startPoint: ScreenPoint;
		endPoint: ScreenPoint;
		badgePoint: ScreenPoint;
		isSuggested: boolean;
		isSelected: boolean;
		draggedSide: LinkSide | null;
		isAnotherLinkBeingDragged: boolean;
		onLinkClicked: (ruleId: string, clientPoint: ScreenPoint) => boolean;
		onEndpointGrabbed: (
			pointerEvent: PointerEvent,
			ruleId: string,
			movingSide: LinkSide
		) => boolean;
	};

	let {
		link,
		startPoint,
		endPoint,
		badgePoint,
		isSuggested,
		isSelected,
		draggedSide,
		isAnotherLinkBeingDragged,
		onLinkClicked,
		onEndpointGrabbed
	}: LinkArrowProps = $props();

	const DRAW_DURATION_IN_MILLISECONDS = 650;
	const LIFTED_EXTRA_STROKE_WIDTH = 1.5;

	let isHovered = $state(false);

	let curvePath = $derived(buildCurvedLinkPath(startPoint, endPoint));
	let roleStyle = $derived(LINK_ROLE_STYLES[link.role]);
	let isLifted = $derived(isHovered || isSelected || draggedSide !== null);
	let isFlowDotShown = $derived(!isSuggested && draggedSide === null && !isMotionReduced());
	let strokeWidth = $derived(
		isLifted ? roleStyle.strokeWidth + LIFTED_EXTRA_STROKE_WIDTH : roleStyle.strokeWidth
	);
	let drawDuration = $derived(isMotionReduced() ? 0 : DRAW_DURATION_IN_MILLISECONDS);
	let endpoints = $derived<{ side: LinkSide; point: ScreenPoint }[]>([
		{ side: 'left', point: startPoint },
		{ side: 'right', point: endPoint }
	]);

	function clickLink(mouseEvent: MouseEvent): boolean {
		mouseEvent.stopPropagation();
		return openLinkAt({ x: mouseEvent.clientX, y: mouseEvent.clientY });
	}

	function openLinkAt(clientPoint: ScreenPoint): boolean {
		return onLinkClicked(link.ruleId, clientPoint);
	}

	function grabEndpoint(pointerEvent: PointerEvent, movingSide: LinkSide): boolean {
		pointerEvent.stopPropagation();
		pointerEvent.preventDefault();
		return onEndpointGrabbed(pointerEvent, link.ruleId, movingSide);
	}
</script>

<g
	class="transition-opacity duration-300 {isAnotherLinkBeingDragged ? 'opacity-30' : 'opacity-100'}"
	data-link-interactive
	role="presentation"
	onpointerenter={() => (isHovered = true)}
	onpointerleave={() => (isHovered = false)}
>
	<!-- The soft glow behind a lifted link. -->
	<path
		d={curvePath}
		fill="none"
		stroke-linecap="round"
		class="{roleStyle.strokeClass} transition-[stroke-opacity,stroke-width] duration-300"
		stroke-width={isLifted ? 14 : 4}
		stroke-opacity={isLifted ? 0.22 : 0}
	/>
	<path
		d={curvePath}
		fill="none"
		stroke-linecap="round"
		class="{roleStyle.strokeClass} {isSuggested
			? 'link-suggested'
			: ''} transition-[stroke-width] duration-200"
		stroke-width={strokeWidth}
		in:draw|global={{ duration: drawDuration, easing: cubicOut }}
		out:draw|global={{ duration: drawDuration * 0.6, easing: cubicIn }}
	/>
	{#if isFlowDotShown}
		<circle r={isLifted ? 3.5 : 2.5} class="pointer-events-none fill-white" opacity="0.9">
			<animateMotion dur={roleStyle.flowDuration} repeatCount="indefinite" path={curvePath} />
		</circle>
	{/if}
	<!-- An invisible, much wider line, because the drawn one is too thin to click. -->
	<path
		d={curvePath}
		fill="none"
		stroke="transparent"
		stroke-width="20"
		pointer-events="stroke"
		class="cursor-pointer"
		role="presentation"
		onclick={clickLink}
	/>

	<LinkBadge
		{badgePoint}
		badgeText={isSuggested ? '?' : roleStyle.badgeText}
		fillClass={roleStyle.fillClass}
		{isLifted}
		{drawDuration}
		onBadgeClicked={clickLink}
		onBadgeOpenedByKeyboard={openLinkAt}
	/>

	{#each endpoints as endpoint (endpoint.side)}
		<LinkEndpointHandle
			point={endpoint.point}
			fillClass={roleStyle.fillClass}
			{isLifted}
			isDragged={draggedSide === endpoint.side}
			onGrabbed={(pointerEvent) => grabEndpoint(pointerEvent, endpoint.side)}
		/>
	{/each}
</g>

<style>
	.link-suggested {
		stroke-dasharray: 4 3;
		animation: march-link 1.2s linear infinite;
	}
	@keyframes march-link {
		to {
			stroke-dashoffset: -14;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.link-suggested {
			animation: none;
		}
	}
</style>
