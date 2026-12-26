import { describe, expect, it } from 'vitest';
import { easeTowards, measureScrollProgress, WHILE_PINNED } from './scrollMeasurement';

const VIEWPORT_HEIGHT = 800;

function measurePinned(top: number): number {
	return measureScrollProgress(
		{
			top,
			height: 2400,
			viewportHeight: VIEWPORT_HEIGHT
		},
		WHILE_PINNED
	);
}

describe('measureScrollProgress', () => {
	it('runs from 0 to 1 while a pinned section is stuck', () => {
		expect(measurePinned(0)).toBe(0);
		expect(measurePinned(-800)).toBe(0.5);
		expect(measurePinned(-1600)).toBe(1);
	});

	it('stays within 0 and 1 outside the section', () => {
		expect(measurePinned(500)).toBe(0);
		expect(measurePinned(-5000)).toBe(1);
	});

	it('follows an element travelling through a chosen part of the screen', () => {
		const range = {
			startsWhenTopReaches: 1,
			endsWhenBottomReaches: 0.5
		};
		const element = {
			height: 200,
			viewportHeight: VIEWPORT_HEIGHT
		};

		expect(measureScrollProgress({ ...element, top: 800 }, range)).toBe(0);
		expect(measureScrollProgress({ ...element, top: 200 }, range)).toBe(1);
	});

	it('does not divide by zero when a pinned section is no taller than the screen', () => {
		const element = {
			top: 10,
			height: VIEWPORT_HEIGHT,
			viewportHeight: VIEWPORT_HEIGHT
		};

		expect(measureScrollProgress(element, WHILE_PINNED)).toBe(0);
		expect(measureScrollProgress({ ...element, top: -10 }, WHILE_PINNED)).toBe(1);
	});
});

describe('easeTowards', () => {
	it('moves closer without passing the target', () => {
		const nextValue = easeTowards(0, 1, 16);

		expect(nextValue).toBeGreaterThan(0);
		expect(nextValue).toBeLessThan(1);
	});

	it('covers the same ground in two short frames as in one long one', () => {
		const afterTwoFrames = easeTowards(easeTowards(0, 1, 8), 1, 8);

		expect(afterTwoFrames).toBeCloseTo(easeTowards(0, 1, 16), 10);
	});

	it('lands exactly on the target so the animation can stop', () => {
		expect(easeTowards(0.9998, 1, 16)).toBe(1);
	});
});
