export type ScrollRange = {
	/** Progress starts when the top edge reaches this share of the screen height: 0 top, 1 bottom. */
	startsWhenTopReaches: number;
	/** Progress finishes when the bottom edge reaches this share of the screen height. */
	endsWhenBottomReaches: number;
};

export type ElementOnScreen = {
	top: number;
	height: number;
	viewportHeight: number;
};

/** For a tall section holding a sticky child: runs for exactly as long as the child is stuck. */
export const WHILE_PINNED: ScrollRange = {
	startsWhenTopReaches: 0,
	endsWhenBottomReaches: 1
};

const SETTLED_DISTANCE = 0.0005;
const CATCH_UP_TIME_IN_MILLISECONDS = 110;

export function measureScrollProgress(element: ElementOnScreen, range: ScrollRange): number {
	const { top, height, viewportHeight } = element;
	const travelledDistance = range.startsWhenTopReaches * viewportHeight - top;
	const totalDistance =
		height + (range.startsWhenTopReaches - range.endsWhenBottomReaches) * viewportHeight;

	if (totalDistance <= 0) return travelledDistance >= 0 ? 1 : 0;

	return Math.min(1, Math.max(0, travelledDistance / totalDistance));
}

/** Closes part of the gap each frame, at the same speed whatever the screen's refresh rate. */
export function easeTowards(
	currentValue: number,
	targetValue: number,
	elapsedMilliseconds: number
): number {
	const remainingDistance = targetValue - currentValue;
	if (Math.abs(remainingDistance) < SETTLED_DISTANCE) return targetValue;

	const shareCovered = 1 - Math.exp(-elapsedMilliseconds / CATCH_UP_TIME_IN_MILLISECONDS);
	return currentValue + remainingDistance * shareCovered;
}
