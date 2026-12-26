import { describe, expect, it } from 'vitest';
import { readEarlyMove } from './cardGesture';
import { chooseEdgeScroll, chooseTilt, pullTowardCentre } from './dragGeometry';

describe('scrolling near an edge', () => {
	it('scrolls towards the edge the pointer is close to', () => {
		expect(chooseEdgeScroll(71, 800)).toBe(-11);
		expect(chooseEdgeScroll(729, 800)).toBe(11);
	});

	it('stays still everywhere else', () => {
		expect(chooseEdgeScroll(72, 800)).toBe(0);
		expect(chooseEdgeScroll(728, 800)).toBe(0);
	});
});

describe('tilting the dragged card', () => {
	it('leans into the movement and keeps some of the previous lean', () => {
		expect(chooseTilt(0, 5)).toBe(4);
		expect(chooseTilt(10, 0)).toBe(7);
	});

	it('never leans too far', () => {
		expect(chooseTilt(0, 500)).toBe(14);
		expect(chooseTilt(0, -500)).toBe(-14);
	});
});

describe('the pull of a drop zone', () => {
	it('draws the card just over half way to the centre', () => {
		const pulledPoint = pullTowardCentre(
			{ x: 0, y: 100 },
			{ left: 50, top: 50, width: 100, height: 100 }
		);
		expect(pulledPoint.x).toBeCloseTo(55);
		expect(pulledPoint.y).toBeCloseTo(100);
	});
});

describe('moving before the card is picked up', () => {
	const startPoint = { x: 100, y: 100 };

	it('picks the card up once a mouse has moved more than a wobble', () => {
		expect(readEarlyMove(startPoint, { x: 106, y: 100 }, false)).toBe('undecided');
		expect(readEarlyMove(startPoint, { x: 107, y: 100 }, false)).toBe('picks_up_card');
	});

	it('means scrolling when a finger moves before it has held still', () => {
		expect(readEarlyMove(startPoint, { x: 100, y: 110 }, true)).toBe('undecided');
		expect(readEarlyMove(startPoint, { x: 100, y: 111 }, true)).toBe('scrolls_page');
	});
});
