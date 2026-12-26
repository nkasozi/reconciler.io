import { buildCurvedLinkPath, findCurvePoint, type ScreenPoint } from '../linker/linkGeometry';
import type { MapEdge, MapNodeId } from './boardLayout';

/** Where a card sits, in pixels from the top left of the board. */
export type NodeBox = {
	left: number;
	right: number;
	middleY: number;
};

export type NodeBoxes = Record<MapNodeId, NodeBox>;

export type DrawnEdge = {
	edgeId: string;
	sideLabel: MapEdge['sideLabel'];
	curvePath: string;
	endPoint: ScreenPoint;
	edgeLabel: string;
	labelPoint: ScreenPoint;
	labelWidth: number;
};

// The two sides arrive slightly apart, so their ends do not sit on top of each other.
const ARRIVAL_OFFSET_IN_PIXELS = 9;
const LABEL_CHARACTER_WIDTH_IN_PIXELS = 6.6;
const LABEL_SIDE_PADDING_IN_PIXELS = 7;

/** Leaves out edges whose cards have not been measured yet. */
export function buildDrawnEdges(mapEdges: MapEdge[], nodeBoxesById: NodeBoxes): DrawnEdge[] {
	return mapEdges.flatMap((mapEdge) => {
		const fromBox = nodeBoxesById[mapEdge.fromNodeId];
		const toBox = nodeBoxesById[mapEdge.toNodeId];
		if (!fromBox || !toBox) return [];

		const arrivalOffset =
			mapEdge.sideLabel === 'compare' ? -ARRIVAL_OFFSET_IN_PIXELS : ARRIVAL_OFFSET_IN_PIXELS;
		const startPoint: ScreenPoint = { x: fromBox.right, y: fromBox.middleY };
		const endPoint: ScreenPoint = { x: toBox.left, y: toBox.middleY + arrivalOffset };
		const labelTextWidth = mapEdge.edgeLabel.length * LABEL_CHARACTER_WIDTH_IN_PIXELS;

		return [
			{
				edgeId: mapEdge.edgeId,
				sideLabel: mapEdge.sideLabel,
				curvePath: buildCurvedLinkPath(startPoint, endPoint),
				endPoint,
				edgeLabel: mapEdge.edgeLabel,
				labelPoint: findCurvePoint(startPoint, endPoint, 0.5),
				labelWidth: labelTextWidth + LABEL_SIDE_PADDING_IN_PIXELS * 2
			}
		];
	});
}
