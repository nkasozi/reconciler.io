<script lang="ts">
	import type { DraggedCard } from '../board/boardActions';
	import { CATEGORY_STYLES } from '../categoryStyles';
	import { fileLetterColor } from '../workflow/fileLetters';
	import type { CardDragPhase } from './cardDrag.svelte';
	import type { ScreenPoint } from './dragGeometry';

	type DragGhostProps = {
		draggedCard: DraggedCard;
		dragPhase: CardDragPhase;
		ghostPoint: ScreenPoint;
		tiltInDegrees: number;
		isOverDropZone: boolean;
	};

	let { draggedCard, dragPhase, ghostPoint, tiltInDegrees, isOverDropZone }: DragGhostProps =
		$props();

	let isLanding = $derived(dragPhase === 'landing');
	let ghostScale = $derived(chooseScale());
	let badgeClass = $derived(chooseBadgeClass(draggedCard));
	let badgeText = $derived(
		draggedCard.cardKind === 'file' ? draggedCard.fileLetter : draggedCard.rowCount.toLocaleString()
	);

	// The card shrinks a little over a drop zone, then falls into it when it is released.
	function chooseScale(): number {
		if (isLanding) return 0.2;
		return isOverDropZone ? 0.86 : 1.04;
	}

	function chooseBadgeClass(card: DraggedCard): string {
		if (card.cardKind === 'file') return `text-gray-900 ${fileLetterColor(card.fileLetter)}`;
		if (!card.category) return 'bg-green-500 text-gray-900';

		const { solidBackgroundClass, textOnSolidClass } = CATEGORY_STYLES[card.category];
		return `${solidBackgroundClass} ${textOnSolidClass}`;
	}
</script>

<div
	class="pointer-events-none fixed top-0 left-0 z-[100]"
	style="transform: translate({ghostPoint.x}px, {ghostPoint.y}px)"
	aria-hidden="true"
>
	<div
		class="rounded-card flex w-max max-w-64 -translate-x-1/2 -translate-y-1/2 items-center gap-2 bg-gray-700 p-2.5 pr-4 text-white shadow-2xl shadow-black transition-[scale,opacity] duration-200 ease-[var(--ease-spring)]"
		style="rotate: {tiltInDegrees}deg; scale: {ghostScale}; opacity: {isLanding ? 0 : 1}"
	>
		<span
			class="rounded-control flex h-8 min-w-8 items-center justify-center px-1.5 text-sm font-extrabold {badgeClass}"
			>{badgeText}</span
		>
		<span class="truncate text-sm font-bold">{draggedCard.cardLabel}</span>
	</div>
</div>
