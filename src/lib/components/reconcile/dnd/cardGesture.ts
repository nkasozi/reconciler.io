import { readClientPoint, type ScreenPoint } from './dragGeometry';

export type CardGestureCallbacks = {
	onPickedUp: (clientPoint: ScreenPoint) => boolean;
	onMoved: (clientPoint: ScreenPoint) => boolean;
	onReleased: (clientPoint: ScreenPoint) => boolean;
	onCancelled: () => boolean;
	/** Runs once when the gesture is over, whether or not the card was ever picked up. */
	onFinished: () => boolean;
};

type EarlyMoveMeaning = 'undecided' | 'picks_up_card' | 'scrolls_page';

type WindowListeners = {
	handleMove: (moveEvent: PointerEvent) => void;
	handleUp: (upEvent: PointerEvent) => void;
	handleCancel: () => void;
	handleKey: (keyboardEvent: KeyboardEvent) => void;
	handleTouchMove: (touchEvent: TouchEvent) => void;
};

const MOUSE_DRAG_DISTANCE_IN_PIXELS = 6;
const TOUCH_SCROLL_DISTANCE_IN_PIXELS = 10;
const TOUCH_HOLD_IN_MILLISECONDS = 200;
const SWALLOW_CLICK_IN_MILLISECONDS = 50;

/**
 * Tells a drag apart from a click or a scroll. A mouse picks the card up by moving a little. A
 * finger or pen picks it up by holding still, because moving straight away scrolls the page.
 */
export function trackCardGesture(
	startEvent: PointerEvent,
	callbacks: CardGestureCallbacks
): boolean {
	const isTouch = startEvent.pointerType !== 'mouse';
	const startPoint = readClientPoint(startEvent);
	let isPickedUp = false;

	const pickUp = (): void => {
		isPickedUp = true;
		callbacks.onPickedUp(startPoint);
	};
	const holdTimer = isTouch ? setTimeout(pickUp, TOUCH_HOLD_IN_MILLISECONDS) : undefined;

	const handleMove = (moveEvent: PointerEvent): void => {
		const clientPoint = readClientPoint(moveEvent);
		if (!isPickedUp) {
			const moveMeaning = readEarlyMove(startPoint, clientPoint, isTouch);
			if (moveMeaning === 'scrolls_page') return finish();
			if (moveMeaning === 'undecided') return;
			pickUp();
		}
		callbacks.onMoved(clientPoint);
	};

	const handleUp = (upEvent: PointerEvent): void => {
		finish();
		if (!isPickedUp) return;
		swallowNextClick();
		callbacks.onReleased(readClientPoint(upEvent));
	};

	const handleCancel = (): void => {
		finish();
		if (isPickedUp) callbacks.onCancelled();
	};

	const stopListening = listenOnWindow({
		handleMove,
		handleUp,
		handleCancel,
		handleKey: (keyboardEvent) => {
			if (keyboardEvent.key === 'Escape') handleCancel();
		},
		handleTouchMove: (touchEvent) => {
			if (isPickedUp) touchEvent.preventDefault();
		}
	});

	function finish(): void {
		clearTimeout(holdTimer);
		stopListening();
		callbacks.onFinished();
	}

	return true;
}

/** Reads what moving means while the card has not been picked up yet. */
export function readEarlyMove(
	startPoint: ScreenPoint,
	clientPoint: ScreenPoint,
	isTouch: boolean
): EarlyMoveMeaning {
	const movedDistance = Math.hypot(clientPoint.x - startPoint.x, clientPoint.y - startPoint.y);
	if (isTouch)
		return movedDistance > TOUCH_SCROLL_DISTANCE_IN_PIXELS ? 'scrolls_page' : 'undecided';
	return movedDistance > MOUSE_DRAG_DISTANCE_IN_PIXELS ? 'picks_up_card' : 'undecided';
}

function listenOnWindow(listeners: WindowListeners): () => void {
	window.addEventListener('pointermove', listeners.handleMove);
	window.addEventListener('pointerup', listeners.handleUp);
	window.addEventListener('pointercancel', listeners.handleCancel);
	window.addEventListener('keydown', listeners.handleKey);
	// Browsers treat window touchmove listeners as passive, and a passive one cannot stop scrolling.
	window.addEventListener('touchmove', listeners.handleTouchMove, { passive: false });

	return () => {
		window.removeEventListener('pointermove', listeners.handleMove);
		window.removeEventListener('pointerup', listeners.handleUp);
		window.removeEventListener('pointercancel', listeners.handleCancel);
		window.removeEventListener('keydown', listeners.handleKey);
		window.removeEventListener('touchmove', listeners.handleTouchMove);
	};
}

// Releasing the mouse over the card it started on also clicks it, which would open the card.
function swallowNextClick(): boolean {
	const swallowClick = (clickEvent: MouseEvent): void => {
		clickEvent.stopPropagation();
		clickEvent.preventDefault();
	};
	window.addEventListener('click', swallowClick, { capture: true, once: true });
	// No click follows a release elsewhere, so the trap is removed before it catches a real one.
	setTimeout(
		() => window.removeEventListener('click', swallowClick, { capture: true }),
		SWALLOW_CLICK_IN_MILLISECONDS
	);
	return true;
}
