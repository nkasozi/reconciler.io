export type ScreenPoint = { x: number; y: number };

export type LinkEndpoints = { startPoint: ScreenPoint; endPoint: ScreenPoint };

const MINIMUM_CURVE_REACH_IN_PIXELS = 24;
const CURVE_REACH_SHARE_OF_WIDTH = 0.5;

// Tried in order. The middle reads best, so the others only matter where links cross.
const BADGE_POSITION_CANDIDATES = [0.5, 0.3, 0.7, 0.18, 0.82];
const MINIMUM_BADGE_SPACING_IN_PIXELS = 28;

export function buildCurvedLinkPath(startPoint: ScreenPoint, endPoint: ScreenPoint): string {
	const { firstControl, secondControl } = findCurveControls(startPoint, endPoint);
	return `M ${startPoint.x} ${startPoint.y} C ${firstControl.x} ${firstControl.y}, ${secondControl.x} ${secondControl.y}, ${endPoint.x} ${endPoint.y}`;
}

/** Finds a point on the drawn curve, where a `curveProgress` of 0 is its start and 1 its end. */
export function findCurvePoint(
	startPoint: ScreenPoint,
	endPoint: ScreenPoint,
	curveProgress: number
): ScreenPoint {
	const { firstControl, secondControl } = findCurveControls(startPoint, endPoint);
	const remainingProgress = 1 - curveProgress;

	// The standard cubic Bézier weights, which always add up to 1.
	const startWeight = remainingProgress ** 3;
	const firstControlWeight = 3 * remainingProgress ** 2 * curveProgress;
	const secondControlWeight = 3 * remainingProgress * curveProgress ** 2;
	const endWeight = curveProgress ** 3;

	const blendAxis = (axis: 'x' | 'y'): number =>
		startWeight * startPoint[axis] +
		firstControlWeight * firstControl[axis] +
		secondControlWeight * secondControl[axis] +
		endWeight * endPoint[axis];

	return { x: blendAxis('x'), y: blendAxis('y') };
}

/** Puts each link's badge on its own curve, keeping badges apart so all can be tapped. */
export function placeLinkBadges(
	endpointsByRuleId: Record<string, LinkEndpoints>
): Record<string, ScreenPoint> {
	const placedBadges: Record<string, ScreenPoint> = {};

	// A fixed order stops badges from swapping places when links are added or change role.
	const sortedLinks = Object.entries(endpointsByRuleId).sort(([firstRuleId], [secondRuleId]) =>
		firstRuleId.localeCompare(secondRuleId)
	);

	for (const [ruleId, { startPoint, endPoint }] of sortedLinks) {
		const candidatePoints = BADGE_POSITION_CANDIDATES.map((curveProgress) =>
			findCurvePoint(startPoint, endPoint, curveProgress)
		);
		const takenPoints = Object.values(placedBadges);
		placedBadges[ruleId] =
			candidatePoints.find((candidatePoint) => isFarFromAll(candidatePoint, takenPoints)) ??
			candidatePoints[0];
	}

	return placedBadges;
}

function findCurveControls(
	startPoint: ScreenPoint,
	endPoint: ScreenPoint
): { firstControl: ScreenPoint; secondControl: ScreenPoint } {
	const controlOffset = Math.max(
		MINIMUM_CURVE_REACH_IN_PIXELS,
		Math.abs(endPoint.x - startPoint.x) * CURVE_REACH_SHARE_OF_WIDTH
	);
	return {
		firstControl: { x: startPoint.x + controlOffset, y: startPoint.y },
		secondControl: { x: endPoint.x - controlOffset, y: endPoint.y }
	};
}

function isFarFromAll(candidatePoint: ScreenPoint, takenPoints: ScreenPoint[]): boolean {
	return takenPoints.every(
		(takenPoint) =>
			Math.hypot(takenPoint.x - candidatePoint.x, takenPoint.y - candidatePoint.y) >=
			MINIMUM_BADGE_SPACING_IN_PIXELS
	);
}
