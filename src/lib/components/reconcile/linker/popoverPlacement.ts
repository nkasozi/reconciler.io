export const POPOVER_WIDTH_IN_PIXELS = 236;

const ARROW_MARGIN_IN_PIXELS = 14;

/** Centres the popover under a point, then slides it back inside the container if it sticks out. */
export function choosePopoverLeft(anchorX: number, containerWidth: number): number {
	const centredLeft = Math.max(0, anchorX - POPOVER_WIDTH_IN_PIXELS / 2);
	const furthestLeft = Math.max(0, containerWidth - POPOVER_WIDTH_IN_PIXELS);
	return Math.min(centredLeft, furthestLeft);
}

/** Keeps the arrow pointing at the anchor, but clear of the popover's rounded corners. */
export function chooseArrowLeft(anchorX: number, popoverLeft: number): number {
	const distanceFromPopover = Math.max(ARROW_MARGIN_IN_PIXELS, anchorX - popoverLeft);
	return Math.min(distanceFromPopover, POPOVER_WIDTH_IN_PIXELS - ARROW_MARGIN_IN_PIXELS);
}
