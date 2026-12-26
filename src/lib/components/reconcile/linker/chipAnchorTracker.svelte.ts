import { tick } from 'svelte';
import type { ScreenPoint } from './linkGeometry';
import { buildColumnKey, type LinkerColumn } from './linkerModel';

type ChipEdges = { leftEdge: ScreenPoint; rightEdge: ScreenPoint };

// Chips slide in one after another, so they are measured again during and after that animation.
const SETTLE_REMEASURE_DELAYS_IN_MILLISECONDS = [250, 700];

/** Keeps track of where each column chip sits, so links can be drawn between them. */
export function createChipAnchorTracker(getContainerElement: () => HTMLElement | undefined) {
	const chipElementsByKey = new Map<string, HTMLElement>();
	let chipEdgesByKey = $state<Record<string, ChipEdges>>({});
	let containerWidth = $state(0);

	function registerChip(column: LinkerColumn, chipElement: HTMLElement): () => void {
		const chipKey = buildColumnKey(column);
		chipElementsByKey.set(chipKey, chipElement);
		return () => chipElementsByKey.delete(chipKey);
	}

	function measureAnchors(): boolean {
		const containerElement = getContainerElement();
		if (!containerElement) return false;

		const containerBox = containerElement.getBoundingClientRect();
		const measuredEdges: Record<string, ChipEdges> = {};
		for (const [chipKey, chipElement] of chipElementsByKey)
			measuredEdges[chipKey] = measureChipEdges(chipElement, containerBox);

		chipEdgesByKey = measuredEdges;
		containerWidth = containerBox.width;
		return true;
	}

	/** Links leave a chip from the edge that faces the other table. */
	function findAnchor(column: LinkerColumn): ScreenPoint | null {
		const chipEdges = chipEdgesByKey[buildColumnKey(column)];
		if (!chipEdges) return null;
		return column.side === 'left' ? chipEdges.rightEdge : chipEdges.leftEdge;
	}

	function watchContainerSize(): () => void {
		const containerElement = getContainerElement();
		const resizeObserver = new ResizeObserver(() => measureAnchors());
		if (containerElement) resizeObserver.observe(containerElement);
		window.addEventListener('resize', measureAnchors);

		return () => {
			resizeObserver.disconnect();
			window.removeEventListener('resize', measureAnchors);
		};
	}

	function remeasureAfterLayoutSettles(): () => void {
		void tick().then(measureAnchors);
		const settleTimers = SETTLE_REMEASURE_DELAYS_IN_MILLISECONDS.map((delayInMilliseconds) =>
			setTimeout(measureAnchors, delayInMilliseconds)
		);
		return () => settleTimers.forEach((settleTimer) => clearTimeout(settleTimer));
	}

	return {
		get containerWidth() {
			return containerWidth;
		},
		registerChip,
		findAnchor,
		watchContainerSize,
		remeasureAfterLayoutSettles
	};
}

function measureChipEdges(chipElement: HTMLElement, containerBox: DOMRect): ChipEdges {
	const chipBox = chipElement.getBoundingClientRect();
	const middleY = chipBox.top + chipBox.height / 2 - containerBox.top;
	return {
		leftEdge: { x: chipBox.left - containerBox.left, y: middleY },
		rightEdge: { x: chipBox.right - containerBox.left, y: middleY }
	};
}
