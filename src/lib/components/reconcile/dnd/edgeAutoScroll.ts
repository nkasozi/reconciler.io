import { chooseEdgeScroll, type ScreenPoint } from './dragGeometry';

/** Scrolls the page, and the board sideways, while a card is held near one of their edges. */
export function scrollNearEdges(pointerPoint: ScreenPoint): boolean {
	window.scrollBy(0, chooseEdgeScroll(pointerPoint.y, window.innerHeight));

	const boardScroller = document.querySelector<HTMLElement>('[data-drag-scroll]');
	if (!boardScroller) return false;

	const boardBox = boardScroller.getBoundingClientRect();
	const isOverBoard = pointerPoint.y > boardBox.top && pointerPoint.y < boardBox.bottom;
	if (!isOverBoard) return false;

	boardScroller.scrollLeft += chooseEdgeScroll(pointerPoint.x - boardBox.left, boardBox.width);
	return true;
}
