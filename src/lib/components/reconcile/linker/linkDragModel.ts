import type { LinkEndpoints, ScreenPoint } from './linkGeometry';
import {
	findLink,
	findOppositeSide,
	readLinkValue,
	type LinkerColumn,
	type LinkSide,
	type LinkView
} from './linkerModel';

export type DraggedEnd = { ruleId: string; movingSide: LinkSide; point: ScreenPoint };

/** The column that is waiting for a partner: a picked up chip, or the fixed end of a moving link. */
export function findLiftedColumn(
	armedColumn: LinkerColumn | null,
	draggedEnd: Pick<DraggedEnd, 'ruleId' | 'movingSide'> | null,
	links: LinkView[]
): LinkerColumn | null {
	if (armedColumn) return armedColumn;

	const draggedLink = findLink(links, draggedEnd?.ruleId);
	if (!draggedEnd || !draggedLink) return null;

	const fixedSide = findOppositeSide(draggedEnd.movingSide);
	return { side: fixedSide, encodedValue: readLinkValue(draggedLink, fixedSide) };
}

/** Finds where a link is drawn, or null while the chips it joins have not been measured yet. */
export function resolveLinkEndpoints(
	link: LinkView,
	draggedEnd: DraggedEnd | null,
	findAnchor: (column: LinkerColumn) => ScreenPoint | null
): LinkEndpoints | null {
	const findEndPoint = (side: LinkSide): ScreenPoint | null => {
		const isBeingDragged = draggedEnd?.ruleId === link.ruleId && draggedEnd.movingSide === side;
		return isBeingDragged
			? draggedEnd.point
			: findAnchor({ side, encodedValue: readLinkValue(link, side) });
	};

	const startPoint = findEndPoint('left');
	const endPoint = findEndPoint('right');
	return startPoint && endPoint ? { startPoint, endPoint } : null;
}
