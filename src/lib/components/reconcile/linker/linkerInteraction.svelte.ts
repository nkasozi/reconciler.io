import type { ColumnOption } from '$lib/engine/planEditing';
import { createChipAnchorTracker } from './chipAnchorTracker.svelte';
import { createChipLinking } from './chipLinking.svelte';
import { createEndpointDragController } from './endpointDragController.svelte';
import { findLiftedColumn, resolveLinkEndpoints, type DraggedEnd } from './linkDragModel';
import { createLinkEditor, type LinkEditorDependencies } from './linkEditor.svelte';
import {
	findLink,
	findOppositeSide,
	isSameColumn,
	readLinkValue,
	type LinkerColumn,
	type LinkSide,
	type LinkView
} from './linkerModel';
import { readLinkerShortcut } from './linkerShortcuts';
import type { LinkEndpoints, ScreenPoint } from './linkGeometry';
import { createPartnerScores, type RequestPartnerScores } from './partnerScores.svelte';

export type RubberBand = { side: LinkSide; anchorPoint: ScreenPoint; pointerPoint: ScreenPoint };

export type LinkerInteractionDependencies = Omit<LinkEditorDependencies, 'findAnchor'> & {
	getLinks: () => LinkView[];
	getColumnOptions: (side: LinkSide) => ColumnOption[];
	requestPartnerScores: RequestPartnerScores;
};

/** Joins the ways of linking columns together, so that starting one of them ends the others. */
export function createLinkerInteraction(dependencies: LinkerInteractionDependencies) {
	const { getLinks, getContainerElement } = dependencies;
	const anchorTracker = createChipAnchorTracker(getContainerElement);
	const { findAnchor } = anchorTracker;

	const linkEditor = createLinkEditor({ ...dependencies, findAnchor });
	const chipLinking = createChipLinking({
		getContainerElement,
		onChipPressed: linkEditor.closePopover,
		onColumnsLinked: linkEditor.createLink
	});
	const endpointDrag = createEndpointDragController({
		getContainerElement,
		findAnchor,
		findEndpointValue,
		onEndpointDropped: linkEditor.moveLinkEnd,
		onEndpointTapped: togglePopover
	});

	const draggedEnd = $derived<DraggedEnd | null>(
		endpointDrag.activeDrag && {
			ruleId: endpointDrag.activeDrag.ruleId,
			movingSide: endpointDrag.activeDrag.movingSide,
			point: endpointDrag.draggedEndPoint
		}
	);
	const liftedColumn = $derived(
		findLiftedColumn(chipLinking.armedColumn, endpointDrag.activeDrag, getLinks())
	);
	const highlightedSide = $derived(liftedColumn && findOppositeSide(liftedColumn.side));
	const rubberBand = $derived(findRubberBand());

	const partnerScores = createPartnerScores({
		getLiftedColumn: () => liftedColumn,
		getColumnOptions: dependencies.getColumnOptions,
		requestPartnerScores: dependencies.requestPartnerScores
	});

	function findEndpointValue(ruleId: string, side: LinkSide): string | null {
		const link = findLink(getLinks(), ruleId);
		return link && readLinkValue(link, side);
	}

	function findLinkEndpoints(link: LinkView): LinkEndpoints | null {
		return resolveLinkEndpoints(link, draggedEnd, findAnchor);
	}

	function findRubberBand(): RubberBand | null {
		const { armedColumn, rubberBandEnd } = chipLinking;
		if (!armedColumn || !rubberBandEnd) return null;

		const anchorPoint = findAnchor(armedColumn);
		return anchorPoint && { side: armedColumn.side, anchorPoint, pointerPoint: rubberBandEnd };
	}

	/** A chip is armed when it was picked up, or when a dragged link end is about to land on it. */
	function isColumnArmed(column: LinkerColumn): boolean {
		const { activeDrag } = endpointDrag;
		const isSnapTarget =
			activeDrag?.movingSide === column.side && activeDrag.snapTargetValue === column.encodedValue;
		return isSnapTarget || isSameColumn(chipLinking.armedColumn, column);
	}

	function togglePopover(ruleId: string, clientPoint: ScreenPoint): boolean {
		return linkEditor.togglePopover(ruleId, clientPoint) && chipLinking.disarmChip();
	}

	function closePopoverWhenPressingElsewhere(pointerEvent: PointerEvent): boolean {
		const pressedElement = pointerEvent.target as Element | null;
		const isPressOnLink = Boolean(
			pressedElement?.closest('[data-link-popover],[data-link-interactive]')
		);
		return !isPressOnLink && linkEditor.closePopover();
	}

	function handleShortcutKeys(keyboardEvent: KeyboardEvent): boolean {
		switch (readLinkerShortcut(keyboardEvent)) {
			case 'dismiss':
				chipLinking.cancelLinking();
				return linkEditor.closePopover();
			case 'unlink':
				return linkEditor.unlinkOpenLink();
			case null:
				return false;
		}
	}

	return {
		get highlightedSide() {
			return highlightedSide;
		},
		get rubberBand() {
			return rubberBand;
		},
		anchorTracker,
		linkEditor,
		chipLinking,
		endpointDrag,
		partnerScores,
		findLinkEndpoints,
		isColumnArmed,
		togglePopover,
		closePopoverWhenPressingElsewhere,
		handleShortcutKeys
	};
}
