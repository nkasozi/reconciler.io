import type { DemoVerdict } from './demoFilePairs';

export type ScatteredPosition = {
	/** Distance from the final place, as a share of the screen's width and height. */
	x: number;
	y: number;
	turnInDegrees: number;
};

export type GatheringRow = {
	reference: string;
	verdict: DemoVerdict;
	leftAmount: string;
	rightAmount: string | null;
	explanation: string;
	leftStart: ScatteredPosition;
	rightStart: ScatteredPosition;
};

export type GatheringStage = 'drop' | 'match' | 'chase';

const MATCH_STARTS_AT = 0.28;
const CHASE_STARTS_AT = 0.66;

export function stageAt(progress: number): GatheringStage {
	if (progress < MATCH_STARTS_AT) return 'drop';
	if (progress < CHASE_STARTS_AT) return 'match';
	return 'chase';
}

function scatter(x: number, y: number, turnInDegrees: number): ScatteredPosition {
	return { x, y, turnInDegrees };
}

export const GATHERING_ROWS: GatheringRow[] = [
	{
		reference: 'INV-301',
		verdict: 'agrees',
		leftAmount: '420.00',
		rightAmount: '420.00',
		explanation: '',
		leftStart: scatter(-0.22, 0.34, -24),
		rightStart: scatter(0.1, 0.12, 14)
	},
	{
		reference: 'INV-302',
		verdict: 'differs',
		leftAmount: '89.50',
		rightAmount: '98.50',
		explanation: 'Swapped digits?',
		leftStart: scatter(0.3, -0.04, 18),
		rightStart: scatter(-0.42, 0.2, -11)
	},
	{
		reference: 'INV-303',
		verdict: 'agrees',
		leftAmount: '1,200.00',
		rightAmount: '1,200.00',
		explanation: '',
		leftStart: scatter(-0.12, -0.1, 9),
		rightStart: scatter(0.24, 0.16, -20)
	},
	{
		reference: 'INV-304',
		verdict: 'only_in_left',
		leftAmount: '640.00',
		rightAmount: null,
		explanation: 'Never paid in',
		leftStart: scatter(0.42, 0.1, -16),
		rightStart: scatter(0, 0, 0)
	},
	{
		reference: 'INV-305',
		verdict: 'agrees',
		leftAmount: '75.25',
		rightAmount: '75.25',
		explanation: '',
		leftStart: scatter(-0.26, -0.18, 21),
		rightStart: scatter(0.05, -0.3, -8)
	}
];
