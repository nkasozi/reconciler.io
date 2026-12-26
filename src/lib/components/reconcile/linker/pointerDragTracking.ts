import type { ScreenPoint } from './linkGeometry';
import type { LinkerColumn } from './linkerModel';

export type PointerDragCallbacks = {
	onDragMoved: (clientPoint: ScreenPoint) => boolean;
	onDragEnded: (clientPoint: ScreenPoint, wasDragged: boolean) => boolean;
};

const DEFAULT_DRAG_START_DISTANCE_IN_PIXELS = 6;

export function toContainerPoint(
	containerElement: HTMLElement,
	clientPoint: ScreenPoint
): ScreenPoint {
	const containerBox = containerElement.getBoundingClientRect();
	return {
		x: clientPoint.x - containerBox.left,
		y: clientPoint.y - containerBox.top
	};
}

export function findColumnAtClientPoint(clientPoint: ScreenPoint): LinkerColumn | null {
	const chipElement = document
		.elementFromPoint(clientPoint.x, clientPoint.y)
		?.closest<HTMLElement>('[data-linker-side]');
	const side = chipElement?.dataset.linkerSide;
	const encodedValue = chipElement?.dataset.linkerValue;

	const isLinkerSide = side === 'left' || side === 'right';
	return isLinkerSide && encodedValue ? { side, encodedValue } : null;
}

/**
 * Follows one pointer until it is released. The window is listened to, not the element, so the
 * drag survives the pointer leaving the chip it started on.
 */
export function trackPointerDrag(
	startEvent: PointerEvent,
	callbacks: PointerDragCallbacks,
	dragStartDistanceInPixels = DEFAULT_DRAG_START_DISTANCE_IN_PIXELS
): boolean {
	const dragOrigin = readClientPoint(startEvent);
	let hasDragStarted = false;

	const handlePointerMove = (moveEvent: PointerEvent): void => {
		const movedPoint = readClientPoint(moveEvent);
		const movedDistance = Math.hypot(movedPoint.x - dragOrigin.x, movedPoint.y - dragOrigin.y);
		// A small wobble is a click with an unsteady hand, not a drag.
		if (!hasDragStarted && movedDistance < dragStartDistanceInPixels) return;

		hasDragStarted = true;
		callbacks.onDragMoved(movedPoint);
	};

	const handlePointerFinished = (finishEvent: PointerEvent): void => {
		window.removeEventListener('pointermove', handlePointerMove);
		window.removeEventListener('pointerup', handlePointerFinished);
		window.removeEventListener('pointercancel', handlePointerFinished);

		const wasCancelled = finishEvent.type === 'pointercancel';
		if (wasCancelled) console.log('[pointerDragTracking] Drag cancelled by the browser');
		callbacks.onDragEnded(readClientPoint(finishEvent), hasDragStarted && !wasCancelled);
	};

	window.addEventListener('pointermove', handlePointerMove);
	window.addEventListener('pointerup', handlePointerFinished);
	window.addEventListener('pointercancel', handlePointerFinished);
	return true;
}

function readClientPoint(pointerEvent: PointerEvent): ScreenPoint {
	return { x: pointerEvent.clientX, y: pointerEvent.clientY };
}
