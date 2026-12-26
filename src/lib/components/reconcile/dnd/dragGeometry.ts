export type ScreenPoint = { x: number; y: number };

type Box = { left: number; top: number; width: number; height: number };

const EDGE_SIZE_IN_PIXELS = 72;
const EDGE_SCROLL_STEP_IN_PIXELS = 11;

const MAXIMUM_TILT_IN_DEGREES = 14;
const TILT_KEPT_PER_MOVE = 0.7;
const TILT_DEGREES_PER_PIXEL_MOVED = 0.8;

// How strongly a drop zone pulls the card towards its centre: 0 is not at all, 1 is all the way.
const MAGNET_STRENGTH = 0.55;

export function readClientPoint(pointerEvent: PointerEvent): ScreenPoint {
	return { x: pointerEvent.clientX, y: pointerEvent.clientY };
}

export function findDropZoneAt(clientPoint: ScreenPoint): HTMLElement | null {
	const elementUnderPointer = document.elementFromPoint(clientPoint.x, clientPoint.y);
	return elementUnderPointer?.closest<HTMLElement>('[data-drop-key]') ?? null;
}

/** How far to scroll in one step when the pointer is at `position` along a `viewLength` long view. */
export function chooseEdgeScroll(position: number, viewLength: number): number {
	if (position < EDGE_SIZE_IN_PIXELS) return -EDGE_SCROLL_STEP_IN_PIXELS;
	if (position > viewLength - EDGE_SIZE_IN_PIXELS) return EDGE_SCROLL_STEP_IN_PIXELS;
	return 0;
}

/** Leans the card into its movement, keeping some of the previous lean so it swings smoothly. */
export function chooseTilt(currentTilt: number, horizontalMovement: number): number {
	const swungTilt =
		currentTilt * TILT_KEPT_PER_MOVE + horizontalMovement * TILT_DEGREES_PER_PIXEL_MOVED;
	return Math.max(-MAXIMUM_TILT_IN_DEGREES, Math.min(MAXIMUM_TILT_IN_DEGREES, swungTilt));
}

export function pullTowardCentre(clientPoint: ScreenPoint, zoneBox: Box): ScreenPoint {
	const zoneCentre = {
		x: zoneBox.left + zoneBox.width / 2,
		y: zoneBox.top + zoneBox.height / 2
	};
	return {
		x: clientPoint.x * (1 - MAGNET_STRENGTH) + zoneCentre.x * MAGNET_STRENGTH,
		y: clientPoint.y * (1 - MAGNET_STRENGTH) + zoneCentre.y * MAGNET_STRENGTH
	};
}
