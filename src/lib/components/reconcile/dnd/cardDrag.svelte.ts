import { Spring } from 'svelte/motion';
import { isMotionReduced } from '../motion';
import { trackCardGesture } from './cardGesture';
import { chooseTilt, findDropZoneAt, pullTowardCentre, type ScreenPoint } from './dragGeometry';
import { scrollNearEdges } from './edgeAutoScroll';

export type CardDragPhase = 'idle' | 'dragging' | 'landing' | 'returning';
export type CardDrag<DraggedThing> = ReturnType<typeof createCardDrag<DraggedThing>>;

const SETTLE_DURATION_IN_MILLISECONDS = 240;
const FRAME_DURATION_IN_MILLISECONDS = 16;
const TILT_KEPT_PER_FRAME = 0.9;
const PICK_UP_VIBRATION_IN_MILLISECONDS = 12;
const DROP_ZONE_VIBRATION_IN_MILLISECONDS = 8;

/** Drags a card with a springy ghost, and reports the `data-drop-key` of the zone it lands on. */
export function createCardDrag<DraggedThing>(
	onDropped: (draggedThing: DraggedThing, dropKey: string) => boolean
) {
	let draggedThing = $state.raw<DraggedThing | null>(null);
	let dragPhase = $state<CardDragPhase>('idle');
	let hoveredDropKey = $state<string | null>(null);
	let tiltInDegrees = $state(0);
	const ghostPosition = new Spring<ScreenPoint>({ x: 0, y: 0 }, { stiffness: 0.32, damping: 0.68 });
	let latestPoint: ScreenPoint = { x: 0, y: 0 };
	let originPoint: ScreenPoint = { x: 0, y: 0 };

	function startCardDrag(startEvent: PointerEvent, thingToDrag: DraggedThing): boolean {
		const pressedElement = startEvent.target as Element;
		const isMainButton = startEvent.button === 0;
		if (!isMainButton || pressedElement.closest('[data-no-drag]')) return false;

		startEvent.stopPropagation();
		let frameTimer: ReturnType<typeof setInterval> | undefined;

		return trackCardGesture(startEvent, {
			onPickedUp: (clientPoint) => {
				frameTimer = setInterval(advanceFrame, FRAME_DURATION_IN_MILLISECONDS);
				return pickUp(thingToDrag, clientPoint);
			},
			onMoved: moveGhost,
			onReleased: (clientPoint) => drop(thingToDrag, clientPoint),
			onCancelled: () => settle('returning'),
			onFinished: () => {
				clearInterval(frameTimer);
				return true;
			}
		});
	}

	function pickUp(thingToDrag: DraggedThing, clientPoint: ScreenPoint): boolean {
		draggedThing = thingToDrag;
		dragPhase = 'dragging';
		originPoint = clientPoint;
		latestPoint = clientPoint;
		void ghostPosition.set(clientPoint, { instant: true });
		navigator.vibrate?.(PICK_UP_VIBRATION_IN_MILLISECONDS);
		return true;
	}

	function moveGhost(clientPoint: ScreenPoint): boolean {
		const horizontalMovement = clientPoint.x - latestPoint.x;
		latestPoint = clientPoint;
		tiltInDegrees = isMotionReduced() ? 0 : chooseTilt(tiltInDegrees, horizontalMovement);

		const dropZone = findDropZoneAt(clientPoint);
		hoverDropZone(dropZone?.dataset.dropKey ?? null);

		const ghostTarget = dropZone
			? pullTowardCentre(clientPoint, dropZone.getBoundingClientRect())
			: clientPoint;
		void ghostPosition.set(ghostTarget, { instant: isMotionReduced() });
		return hoveredDropKey !== null;
	}

	function hoverDropZone(dropKey: string | null): boolean {
		const isEnteringZone = Boolean(dropKey) && dropKey !== hoveredDropKey;
		hoveredDropKey = dropKey;
		if (isEnteringZone) navigator.vibrate?.(DROP_ZONE_VIBRATION_IN_MILLISECONDS);
		return isEnteringZone;
	}

	// Runs without pointer movement, so a card held still straightens up and keeps scrolling.
	function advanceFrame(): boolean {
		tiltInDegrees *= TILT_KEPT_PER_FRAME;
		return scrollNearEdges(latestPoint);
	}

	function drop(thingToDrag: DraggedThing, clientPoint: ScreenPoint): boolean {
		const dropKey = findDropZoneAt(clientPoint)?.dataset.dropKey;
		console.log(`[cardDrag] Dropped on ${dropKey ?? 'nothing'}`);
		if (!dropKey) return settle('returning');

		settle('landing');
		return onDropped(thingToDrag, dropKey);
	}

	function settle(finalPhase: 'landing' | 'returning'): boolean {
		dragPhase = finalPhase;
		hoveredDropKey = null;
		tiltInDegrees = 0;
		if (finalPhase === 'returning')
			void ghostPosition.set(originPoint, { instant: isMotionReduced() });

		setTimeout(
			() => finishSettling(finalPhase),
			isMotionReduced() ? 0 : SETTLE_DURATION_IN_MILLISECONDS
		);
		return true;
	}

	function finishSettling(finalPhase: CardDragPhase): boolean {
		const hasNewDragStarted = dragPhase !== finalPhase;
		if (hasNewDragStarted) return false;
		dragPhase = 'idle';
		draggedThing = null;
		return true;
	}

	return {
		get draggedThing() {
			return draggedThing;
		},
		get dragPhase() {
			return dragPhase;
		},
		get hoveredDropKey() {
			return hoveredDropKey;
		},
		get tiltInDegrees() {
			return tiltInDegrees;
		},
		get ghostPoint() {
			return ghostPosition.current;
		},
		startCardDrag
	};
}
