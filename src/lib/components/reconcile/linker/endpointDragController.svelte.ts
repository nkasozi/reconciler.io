import { backOut, cubicOut } from 'svelte/easing';
import { Tween } from 'svelte/motion';
import { isMotionReduced } from '../motion';
import type { ScreenPoint } from './linkGeometry';
import type { LinkerColumn, LinkSide } from './linkerModel';
import { findColumnAtClientPoint, toContainerPoint, trackPointerDrag } from './pointerDragTracking';

export type ActiveEndpointDrag = {
	ruleId: string;
	movingSide: LinkSide;
	originalValue: string;
	snapTargetValue: string | null;
};

export type EndpointDragDependencies = {
	getContainerElement: () => HTMLElement | undefined;
	findAnchor: (column: LinkerColumn) => ScreenPoint | null;
	findEndpointValue: (ruleId: string, side: LinkSide) => string | null;
	onEndpointDropped: (ruleId: string, newColumn: LinkerColumn) => boolean;
	onEndpointTapped: (ruleId: string, clientPoint: ScreenPoint) => boolean;
};

type SnapTarget = { column: LinkerColumn; anchor: ScreenPoint };

const SNAP_DURATION_IN_MILLISECONDS = 140;
const SPRING_BACK_DURATION_IN_MILLISECONDS = 480;

// The end dots are only ever grabbed on purpose, so they start moving sooner than chips do.
const DRAG_START_DISTANCE_IN_PIXELS = 3;

/** Lets a person pick up one end of a link and drop it on another column of the same table. */
export function createEndpointDragController(dependencies: EndpointDragDependencies) {
	let activeDrag = $state<ActiveEndpointDrag | null>(null);
	const draggedEndPoint = new Tween<ScreenPoint>({ x: 0, y: 0 }, { duration: 0, easing: cubicOut });

	function startEndpointDrag(
		pointerEvent: PointerEvent,
		ruleId: string,
		movingSide: LinkSide
	): boolean {
		const containerElement = dependencies.getContainerElement();
		const originalValue = dependencies.findEndpointValue(ruleId, movingSide);
		const originAnchor = originalValue
			? dependencies.findAnchor({ side: movingSide, encodedValue: originalValue })
			: null;
		if (!containerElement || !originalValue || !originAnchor) {
			console.warn(
				`[endpointDragController] Could not start dragging the ${movingSide} end of ${ruleId}`
			);
			return false;
		}

		console.log(`[endpointDragController] Picked up the ${movingSide} end of ${ruleId}`);
		void draggedEndPoint.set(originAnchor, { duration: 0 });
		activeDrag = {
			ruleId,
			movingSide,
			originalValue,
			snapTargetValue: null
		};

		return trackPointerDrag(
			pointerEvent,
			{
				onDragMoved: (clientPoint) => followPointer(clientPoint, containerElement),
				onDragEnded: finishDrag
			},
			DRAG_START_DISTANCE_IN_PIXELS
		);
	}

	function followPointer(clientPoint: ScreenPoint, containerElement: HTMLElement): boolean {
		if (!activeDrag) return false;

		const snapTarget = findSnapTarget(clientPoint, activeDrag.movingSide);
		const snapTargetValue = snapTarget?.column.encodedValue ?? null;
		const isNewlySnapped =
			snapTargetValue !== null && snapTargetValue !== activeDrag.snapTargetValue;
		const shouldGlide = isNewlySnapped && !isMotionReduced();

		activeDrag = { ...activeDrag, snapTargetValue };
		void draggedEndPoint.set(
			snapTarget?.anchor ?? toContainerPoint(containerElement, clientPoint),
			{ duration: shouldGlide ? SNAP_DURATION_IN_MILLISECONDS : 0 }
		);
		return true;
	}

	function finishDrag(clientPoint: ScreenPoint, wasDragged: boolean): boolean {
		const finishedDrag = activeDrag;
		if (!finishedDrag) return false;

		if (!wasDragged) {
			activeDrag = null;
			return dependencies.onEndpointTapped(finishedDrag.ruleId, clientPoint);
		}

		const dropTarget = findSnapTarget(clientPoint, finishedDrag.movingSide);
		if (!dropTarget) return springBackToOrigin(finishedDrag);

		activeDrag = null;
		return dependencies.onEndpointDropped(finishedDrag.ruleId, dropTarget.column);
	}

	function springBackToOrigin(drag: ActiveEndpointDrag): boolean {
		console.log(
			`[endpointDragController] Link ${drag.ruleId} was not dropped on a column, so it springs back`
		);
		const originAnchor = dependencies.findAnchor({
			side: drag.movingSide,
			encodedValue: drag.originalValue
		});
		if (!originAnchor || isMotionReduced()) {
			activeDrag = null;
			return false;
		}

		activeDrag = { ...drag, snapTargetValue: null };
		void draggedEndPoint
			.set(originAnchor, { duration: SPRING_BACK_DURATION_IN_MILLISECONDS, easing: backOut })
			.then(() => {
				if (activeDrag?.ruleId === drag.ruleId) activeDrag = null;
			});
		return true;
	}

	function findSnapTarget(clientPoint: ScreenPoint, movingSide: LinkSide): SnapTarget | null {
		const column = findColumnAtClientPoint(clientPoint);
		if (column?.side !== movingSide) return null;

		const anchor = dependencies.findAnchor(column);
		return anchor ? { column, anchor } : null;
	}

	return {
		get activeDrag() {
			return activeDrag;
		},
		get draggedEndPoint() {
			return draggedEndPoint.current;
		},
		startEndpointDrag
	};
}
