<svelte:options namespace="svg" />

<script lang="ts">
	import { scale } from 'svelte/transition';
	import type { ScreenPoint } from './linkGeometry';

	type LinkBadgeProps = {
		badgePoint: ScreenPoint;
		badgeText: string;
		fillClass: string;
		isLifted: boolean;
		drawDuration: number;
		onBadgeClicked: (mouseEvent: MouseEvent) => boolean;
		onBadgeOpenedByKeyboard: (clientPoint: ScreenPoint) => boolean;
	};

	let {
		badgePoint,
		badgeText,
		fillClass,
		isLifted,
		drawDuration,
		onBadgeClicked,
		onBadgeOpenedByKeyboard
	}: LinkBadgeProps = $props();

	const TEXT_BASELINE_OFFSET_IN_PIXELS = 4;

	// SVG groups have no built-in button behaviour, so Enter and Space are handled here.
	function openFromKeyboard(keyboardEvent: KeyboardEvent): boolean {
		const isActivationKey = keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ';
		if (!isActivationKey) return false;

		keyboardEvent.preventDefault();
		const badgeBox = (keyboardEvent.currentTarget as SVGGElement).getBoundingClientRect();
		return onBadgeOpenedByKeyboard({
			x: badgeBox.left + badgeBox.width / 2,
			y: badgeBox.bottom
		});
	}
</script>

<!-- The badge pops in while its line is still being drawn, and leaves before the line does. -->
<g
	class="scale-from-center cursor-pointer outline-none"
	style="pointer-events: auto"
	role="button"
	tabindex="0"
	aria-label="Link options"
	onclick={onBadgeClicked}
	onkeydown={openFromKeyboard}
	in:scale|global={{ duration: drawDuration * 0.7, delay: drawDuration * 0.45, start: 0.2 }}
	out:scale|global={{ duration: drawDuration * 0.4 }}
>
	<circle
		cx={badgePoint.x}
		cy={badgePoint.y}
		r={isLifted ? 13 : 11}
		class="{fillClass} stroke-gray-900 transition-[r] duration-200 ease-[var(--ease-spring)]"
		stroke-width="3"
	/>
	<text
		x={badgePoint.x}
		y={badgePoint.y + TEXT_BASELINE_OFFSET_IN_PIXELS}
		text-anchor="middle"
		class="pointer-events-none fill-gray-900 text-[11px] font-bold select-none">{badgeText}</text
	>
</g>

<style>
	.scale-from-center {
		transform-box: fill-box;
		transform-origin: center;
	}
</style>
