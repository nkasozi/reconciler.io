import type { ScreenPoint } from './linkGeometry';
import { isSameColumn, type LinkerColumn } from './linkerModel';
import { findColumnAtClientPoint, toContainerPoint, trackPointerDrag } from './pointerDragTracking';

export type ChipLinkingDependencies = {
	getContainerElement: () => HTMLElement | undefined;
	onChipPressed: () => boolean;
	onColumnsLinked: (leftValue: string, rightValue: string) => boolean;
};

// The browser sends a click right after a drag ends, and that click must not pick up the chip.
const IGNORE_CLICK_AFTER_DRAG_IN_MILLISECONDS = 50;

/**
 * Links two columns either by dragging one chip onto another, or by pressing one chip and then
 * the other. The armed column is the first of the two.
 */
export function createChipLinking(dependencies: ChipLinkingDependencies) {
	let armedColumn = $state<LinkerColumn | null>(null);
	let rubberBandEnd = $state<ScreenPoint | null>(null);
	let wasJustDragged = false;

	function activateChip(column: LinkerColumn): boolean {
		if (wasJustDragged) {
			wasJustDragged = false;
			return false;
		}

		dependencies.onChipPressed();
		if (armedColumn && armedColumn.side !== column.side) return linkColumns(armedColumn, column);

		armedColumn = isSameColumn(armedColumn, column) ? null : column;
		return true;
	}

	function startChipDrag(pointerEvent: PointerEvent, column: LinkerColumn): boolean {
		const containerElement = dependencies.getContainerElement();
		if (!containerElement || isTouchMeantForScrolling(pointerEvent)) return false;

		return trackPointerDrag(pointerEvent, {
			onDragMoved: (clientPoint) => {
				armedColumn = column;
				rubberBandEnd = toContainerPoint(containerElement, clientPoint);
				return true;
			},
			onDragEnded: (clientPoint, wasDragged) =>
				wasDragged ? finishChipDrag(column, clientPoint) : abandonInterruptedDrag()
		});
	}

	function finishChipDrag(draggedColumn: LinkerColumn, clientPoint: ScreenPoint): boolean {
		ignoreClickAfterDrag();

		const dropColumn = findColumnAtClientPoint(clientPoint);
		if (dropColumn && dropColumn.side !== draggedColumn.side)
			return linkColumns(draggedColumn, dropColumn);

		cancelLinking();
		return false;
	}

	/** The browser can take a drag over, to scroll for example, which must not leave the line behind. */
	function abandonInterruptedDrag(): boolean {
		const wasDragUnderWay = rubberBandEnd !== null;
		return wasDragUnderWay && cancelLinking();
	}

	function linkColumns(firstColumn: LinkerColumn, secondColumn: LinkerColumn): boolean {
		cancelLinking();
		return firstColumn.side === 'left'
			? dependencies.onColumnsLinked(firstColumn.encodedValue, secondColumn.encodedValue)
			: dependencies.onColumnsLinked(secondColumn.encodedValue, firstColumn.encodedValue);
	}

	function ignoreClickAfterDrag(): boolean {
		wasJustDragged = true;
		setTimeout(() => (wasJustDragged = false), IGNORE_CLICK_AFTER_DRAG_IN_MILLISECONDS);
		return true;
	}

	function disarmChip(): boolean {
		armedColumn = null;
		return true;
	}

	function cancelLinking(): boolean {
		rubberBandEnd = null;
		return disarmChip();
	}

	return {
		get armedColumn() {
			return armedColumn;
		},
		get rubberBandEnd() {
			return rubberBandEnd;
		},
		activateChip,
		startChipDrag,
		disarmChip,
		cancelLinking
	};
}

// A finger on a chip usually scrolls the page, so only the connector dot starts a touch drag.
function isTouchMeantForScrolling(pointerEvent: PointerEvent): boolean {
	const touchedElement = pointerEvent.target as Element;
	return pointerEvent.pointerType === 'touch' && !touchedElement.closest('[data-connector]');
}
