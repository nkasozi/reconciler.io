export type ConfettiPiece = {
	pieceId: string;
	colorClass: string;
	shapeClass: string;
	horizontalDrift: number;
	verticalLift: number;
	spinDegrees: number;
	delayInMilliseconds: number;
	widthInPixels: number;
	heightInPixels: number;
};

const COLOR_CLASSES = [
	'bg-green-500',
	'bg-blue-500',
	'bg-green-400',
	'bg-blue-400',
	'bg-orange-400',
	'bg-red-400',
	'bg-white'
];
const NUMBER_OF_PIECES = 46;
const EVERY_NTH_PIECE_IS_ROUND = 3;
const PAPER_HEIGHT_TO_WIDTH_RATIO = 1.8;
// Lifts the whole burst, so it seems thrown up into the air before it falls.
const UPWARD_THROW_IN_PIXELS = 140;

function pickBetween(lowest: number, highest: number): number {
	return lowest + Math.random() * (highest - lowest);
}

/** Pieces fly out in every direction, evenly spread with a little disorder. */
function buildConfettiPiece(burstKey: number, pieceIndex: number): ConfettiPiece {
	const evenAngle = (Math.PI * 2 * pieceIndex) / NUMBER_OF_PIECES;
	const launchAngle = evenAngle + pickBetween(0, 0.5);
	const launchSpeed = pickBetween(120, 300);
	const isRound = pieceIndex % EVERY_NTH_PIECE_IS_ROUND === 0;
	const widthInPixels = pickBetween(6, 12);

	return {
		pieceId: `${burstKey}-${pieceIndex}`,
		colorClass: COLOR_CLASSES[pieceIndex % COLOR_CLASSES.length],
		shapeClass: isRound ? 'rounded-full' : 'rounded-[1px]',
		horizontalDrift: Math.cos(launchAngle) * launchSpeed,
		verticalLift: Math.sin(launchAngle) * launchSpeed - UPWARD_THROW_IN_PIXELS,
		spinDegrees: pickBetween(-450, 450),
		delayInMilliseconds: pickBetween(0, 120),
		widthInPixels,
		heightInPixels: isRound ? widthInPixels : widthInPixels * PAPER_HEIGHT_TO_WIDTH_RATIO
	};
}

export function buildConfettiPieces(burstKey: number): ConfettiPiece[] {
	return Array.from({ length: NUMBER_OF_PIECES }, (_, pieceIndex) =>
		buildConfettiPiece(burstKey, pieceIndex)
	);
}
