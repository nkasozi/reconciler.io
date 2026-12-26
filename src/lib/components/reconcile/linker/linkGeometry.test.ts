import { describe, expect, it } from 'vitest';
import { buildCurvedLinkPath, findCurvePoint, placeLinkBadges } from './linkGeometry';
import { chooseArrowLeft, choosePopoverLeft } from './popoverPlacement';

const START = { x: 0, y: 0 };
const END = { x: 100, y: 40 };

describe('link curves', () => {
	it('leaves and arrives horizontally', () => {
		expect(buildCurvedLinkPath(START, END)).toBe('M 0 0 C 50 0, 50 40, 100 40');
	});

	it('still curves when the ends are close together', () => {
		expect(buildCurvedLinkPath(START, { x: 10, y: 40 })).toBe('M 0 0 C 24 0, -14 40, 10 40');
	});

	it('finds the ends and the middle of the curve', () => {
		expect(findCurvePoint(START, END, 0)).toEqual(START);
		expect(findCurvePoint(START, END, 0.5)).toEqual({ x: 50, y: 20 });
		expect(findCurvePoint(START, END, 1)).toEqual(END);
	});
});

describe('link badges', () => {
	it('sit in the middle when they have room', () => {
		const farAway = { startPoint: { x: 0, y: 200 }, endPoint: { x: 100, y: 200 } };
		const badges = placeLinkBadges({
			first: { startPoint: START, endPoint: END },
			second: farAway
		});
		expect(badges).toEqual({ first: { x: 50, y: 20 }, second: { x: 50, y: 200 } });
	});

	it('move along the curve when the middle is taken', () => {
		const endpoints = { startPoint: START, endPoint: { x: 200, y: 0 } };
		const badges = placeLinkBadges({ b: endpoints, a: endpoints });
		expect(badges.a.x).toBe(100);
		expect(badges.b).toEqual(findCurvePoint(endpoints.startPoint, endpoints.endPoint, 0.3));
	});

	it('fall back to the middle when nowhere is free', () => {
		const tinyLink = { startPoint: START, endPoint: { x: 1, y: 1 } };
		const badges = placeLinkBadges({ a: tinyLink, b: tinyLink });
		expect(badges.b).toEqual(badges.a);
	});
});

describe('popover placement', () => {
	it('centres the popover under the point', () => {
		expect(choosePopoverLeft(300, 800)).toBe(182);
		expect(chooseArrowLeft(300, 182)).toBe(118);
	});

	it('stays inside the container and keeps pointing at the link', () => {
		expect(choosePopoverLeft(20, 800)).toBe(0);
		expect(choosePopoverLeft(790, 800)).toBe(564);
		expect(chooseArrowLeft(5, 0)).toBe(14);
		expect(chooseArrowLeft(790, 564)).toBe(222);
	});

	it('starts at the left edge when the container is narrower than the popover', () => {
		expect(choosePopoverLeft(100, 200)).toBe(0);
	});
});
