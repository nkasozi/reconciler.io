<svelte:options namespace="svg" />

<script lang="ts">
	import { scale } from 'svelte/transition';
	import { isMotionReduced } from '../motion';
	import type { ScreenPoint } from './linkGeometry';

	type LinkEndpointHandleProps = {
		point: ScreenPoint;
		fillClass: string;
		isLifted: boolean;
		isDragged: boolean;
		onGrabbed: (pointerEvent: PointerEvent) => boolean;
	};

	let { point, fillClass, isLifted, isDragged, onGrabbed }: LinkEndpointHandleProps = $props();

	const RING_DURATION_IN_MILLISECONDS = 220;

	let dotRadius = $derived(chooseDotRadius());

	function chooseDotRadius(): number {
		if (isDragged) return 7;
		return isLifted ? 6 : 4;
	}
</script>

<!-- A dragged end ignores the pointer, so the column underneath it can be found. -->
<g
	class="endpoint-handle {isDragged ? 'pointer-events-none' : 'cursor-grab'}"
	style="touch-action: none; pointer-events: {isDragged ? 'none' : 'auto'}"
	role="presentation"
	onpointerdown={onGrabbed}
>
	<circle cx={point.x} cy={point.y} r="14" fill="transparent" />
	{#if isLifted}
		<circle
			cx={point.x}
			cy={point.y}
			r="9"
			class="{fillClass} handle-ring scale-from-center pointer-events-none"
			opacity="0.35"
			transition:scale={{ duration: isMotionReduced() ? 0 : RING_DURATION_IN_MILLISECONDS }}
		/>
	{/if}
	<circle
		cx={point.x}
		cy={point.y}
		r={dotRadius}
		class="{fillClass} stroke-gray-900 transition-[r] duration-200 ease-[var(--ease-spring)]"
		stroke-width="2.5"
	/>
</g>

<style>
	.scale-from-center {
		transform-box: fill-box;
		transform-origin: center;
	}
	.handle-ring {
		animation: handle-breathe 1.4s ease-in-out infinite;
	}
	@keyframes handle-breathe {
		50% {
			transform: scale(1.35);
			opacity: 0.15;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.handle-ring {
			animation: none;
		}
	}
</style>
