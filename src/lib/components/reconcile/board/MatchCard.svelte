<script lang="ts">
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import { computeMatchedPercent } from '../resultTotals';
	import type { StageState } from '../workflow/workflowModel';
	import type { DraggedCard } from './boardActions';
	import { buildPileCard, buildWholeResultCard, describePileRows } from './boardCards';
	import type { DropChoice } from './dropChoices';
	import DropZones from './DropZones.svelte';
	import PileButtons from './PileButtons.svelte';

	type MatchCardProps = {
		stage: StageState;
		labels: TableLabels;
		isActive: boolean;
		isRunning: boolean;
		dropChoices: DropChoice[];
		hoveredDropKey: string | null;
		onCardGrabbed: (pointerEvent: PointerEvent, draggedCard: DraggedCard) => boolean;
		onStageOpened: (stageId: string, category: ResultCategory | null) => boolean;
	};

	let {
		stage,
		labels,
		isActive,
		isRunning,
		dropChoices,
		hoveredDropKey,
		onCardGrabbed,
		onStageOpened
	}: MatchCardProps = $props();

	let categoryCounts = $derived(stage.runSummary?.categoryCounts ?? null);
	let matchedPercent = $derived(categoryCounts ? computeMatchedPercent(categoryCounts) : 0);
	let statusText = $derived(categoryCounts ? `${matchedPercent}% matched` : 'Needs a link');
	let statusColorClass = $derived(matchedPercent === 100 ? 'text-green-400' : 'text-gray-300');
	let outlineClass = $derived(
		isActive
			? 'ring-2 ring-green-500'
			: 'ring-1 ring-gray-700 hover:-translate-y-0.5 hover:ring-gray-500'
	);

	function openMatch(): boolean {
		return onStageOpened(stage.stageId, null);
	}

	function openPile(category: ResultCategory): boolean {
		return onStageOpened(stage.stageId, category);
	}

	function grabWholeResult(pointerEvent: PointerEvent): boolean {
		if (!stage.runSummary) return false;
		return onCardGrabbed(pointerEvent, buildWholeResultCard(stage));
	}

	function grabPile(pointerEvent: PointerEvent, category: ResultCategory): boolean {
		const pileCard = buildPileCard(stage, category, describePileRows(category, labels));
		return onCardGrabbed(pointerEvent, pileCard);
	}
</script>

<div class="relative">
	<div
		class="rounded-card relative overflow-hidden bg-gray-900 shadow-lg transition-all duration-300 ease-[var(--ease-spring)] {outlineClass}"
	>
		{#if isRunning}
			<span class="running-line absolute inset-x-0 top-0 h-1 bg-green-500"></span>
		{/if}

		<button
			type="button"
			class="block w-full cursor-grab touch-pan-x p-3 pb-2 text-left select-none active:cursor-grabbing"
			onclick={openMatch}
			onpointerdown={grabWholeResult}
			aria-label="Open match {stage.stageNumber}"
			title="Click to open, or drag the whole result onto another card"
		>
			<span class="flex items-center justify-between gap-2">
				<span class="text-xs font-extrabold tracking-wider text-green-400 uppercase">
					Match {stage.stageNumber}
				</span>
				<span class="text-xs font-bold tabular-nums {statusColorClass}">{statusText}</span>
			</span>
			<span class="mt-1.5 block truncate text-center text-sm font-semibold text-white">
				{labels.leftLabel} <span class="text-gray-500">⇄</span>
				{labels.rightLabel}
			</span>
		</button>

		{#if categoryCounts}
			<PileButtons {categoryCounts} {labels} onPileOpened={openPile} onPileGrabbed={grabPile} />
		{/if}
	</div>

	{#if dropChoices.length > 0}
		<DropZones {dropChoices} {hoveredDropKey} />
	{/if}
</div>

<style>
	.running-line {
		animation: run-across 0.9s ease-in-out infinite;
		transform-origin: left;
	}
	@keyframes run-across {
		0% {
			transform: translateX(-100%);
		}
		100% {
			transform: translateX(100%);
		}
	}
</style>
