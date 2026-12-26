import { tick } from 'svelte';
import type { ActionReturn } from 'svelte/action';
import type { MapNodeId } from './boardLayout';
import type { NodeBox, NodeBoxes } from './edgeDrawing';

// Cards spring into place after a change, so one measurement is not enough. These catch them
// when most have arrived, and again once the later staggered cards have landed.
const SETTLE_DELAYS_IN_MILLISECONDS = [320, 700];

function measureNode(nodeElement: HTMLElement, boardBox: DOMRect): NodeBox {
	const nodeBox = nodeElement.getBoundingClientRect();

	return {
		left: nodeBox.left - boardBox.left,
		right: nodeBox.right - boardBox.left,
		middleY: nodeBox.top + nodeBox.height / 2 - boardBox.top
	};
}

/** Knows where every card on the board is, so lines can be drawn between them. */
export function createNodeMeasurer() {
	const nodeElementsById = new Map<MapNodeId, HTMLElement>();
	let trackedBoard: HTMLElement | null = null;
	let nodeBoxesById = $state<NodeBoxes>({});

	function measureNodes(): boolean {
		if (!trackedBoard) return false;

		const boardBox = trackedBoard.getBoundingClientRect();
		nodeBoxesById = Object.fromEntries(
			[...nodeElementsById].map(([nodeId, nodeElement]) => [
				nodeId,
				measureNode(nodeElement, boardBox)
			])
		);
		return true;
	}

	function trackBoard(boardElement: HTMLElement): ActionReturn {
		const resizeObserver = new ResizeObserver(measureNodes);
		resizeObserver.observe(boardElement);
		trackedBoard = boardElement;

		return {
			destroy: () => {
				resizeObserver.disconnect();
				trackedBoard = null;
			}
		};
	}

	function trackNode(nodeElement: HTMLElement, nodeId: MapNodeId): ActionReturn<MapNodeId> {
		nodeElementsById.set(nodeId, nodeElement);
		return { destroy: () => nodeElementsById.delete(nodeId) };
	}

	function measureUntilSettled(): () => void {
		void tick().then(measureNodes);
		const settleTimers = SETTLE_DELAYS_IN_MILLISECONDS.map((delayInMilliseconds) =>
			setTimeout(measureNodes, delayInMilliseconds)
		);

		return () => settleTimers.forEach((settleTimer) => clearTimeout(settleTimer));
	}

	return {
		get nodeBoxesById() {
			return nodeBoxesById;
		},
		trackBoard,
		trackNode,
		measureUntilSettled
	};
}
