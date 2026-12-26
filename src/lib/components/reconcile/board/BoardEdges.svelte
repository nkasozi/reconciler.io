<script lang="ts">
	import type { MapEdge } from './boardLayout';
	import { buildDrawnEdges, type NodeBoxes } from './edgeDrawing';

	type BoardEdgesProps = {
		mapEdges: MapEdge[];
		nodeBoxesById: NodeBoxes;
	};

	const STROKE_CLASS_BY_SIDE: Record<MapEdge['sideLabel'], string> = {
		compare: 'stroke-blue-500',
		against: 'stroke-red-400'
	};
	const FILL_CLASS_BY_SIDE: Record<MapEdge['sideLabel'], string> = {
		compare: 'fill-blue-500',
		against: 'fill-red-400'
	};

	let { mapEdges, nodeBoxesById }: BoardEdgesProps = $props();

	let drawnEdges = $derived(buildDrawnEdges(mapEdges, nodeBoxesById));
</script>

<svg
	class="pointer-events-none absolute top-0 left-0 h-full w-full overflow-visible"
	aria-hidden="true"
>
	{#each drawnEdges as drawnEdge (drawnEdge.edgeId)}
		<path
			d={drawnEdge.curvePath}
			fill="none"
			stroke-width="3"
			class={STROKE_CLASS_BY_SIDE[drawnEdge.sideLabel]}
		/>
		<path
			d={drawnEdge.curvePath}
			fill="none"
			stroke-width="3"
			stroke-linecap="round"
			class="flow-dashes stroke-white"
		/>
		<circle
			cx={drawnEdge.endPoint.x}
			cy={drawnEdge.endPoint.y}
			r="4.5"
			class={FILL_CLASS_BY_SIDE[drawnEdge.sideLabel]}
		/>

		{#if drawnEdge.edgeLabel}
			<rect
				x={drawnEdge.labelPoint.x - drawnEdge.labelWidth / 2}
				y={drawnEdge.labelPoint.y - 10}
				width={drawnEdge.labelWidth}
				height="20"
				rx="3"
				class="fill-orange-400"
			/>
			<text
				x={drawnEdge.labelPoint.x}
				y={drawnEdge.labelPoint.y + 4}
				text-anchor="middle"
				class="fill-gray-900 text-xs font-bold"
			>
				{drawnEdge.edgeLabel}
			</text>
		{/if}
	{/each}
</svg>

<style>
	.flow-dashes {
		stroke-dasharray: 2 22;
		animation: data-flow 1.4s linear infinite;
	}
	@keyframes data-flow {
		to {
			stroke-dashoffset: -24;
		}
	}
</style>
