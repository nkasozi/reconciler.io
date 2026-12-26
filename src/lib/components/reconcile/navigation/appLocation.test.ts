import { describe, expect, it } from 'vitest';
import {
	buildUrlForLocation,
	describeLocationForBackButton,
	isOnlyGainingSavedId,
	readLocationFromUrl,
	START_LOCATION,
	type AppLocation,
	buildExampleUrl,
	readExampleId
} from './appLocation';

const readPath = (pathWithQuery: string): AppLocation =>
	readLocationFromUrl(new URL(pathWithQuery, 'http://localhost'));
const MATCH_TWO: AppLocation = {
	view: 'match',
	matchNumber: 2,
	detailTab: 'links',
	reconciliationId: 'r1'
};

describe('addresses for every screen', () => {
	it('round-trips through the address bar', () => {
		for (const location of [
			START_LOCATION,
			MATCH_TWO,
			{ ...MATCH_TWO, detailTab: 'results' as const }
		])
			expect(readPath(buildUrlForLocation(location))).toEqual(location);
		expect(buildUrlForLocation(MATCH_TWO)).toBe('/reconcile?r=r1&match=2&show=links');
	});

	it('still understands addresses from the previous version', () => {
		expect(readPath('/reconcile?r=r1&view=links&step=2')).toEqual(MATCH_TWO);
		expect(readPath('/reconcile?r=r1&view=map')).toEqual({
			view: 'match',
			matchNumber: null,
			detailTab: 'results',
			reconciliationId: 'r1'
		});
		expect(readPath('/reconcile?start=several')).toEqual(START_LOCATION);
	});

	it('knows when only the saved id was added', () => {
		expect(isOnlyGainingSavedId(MATCH_TWO, { ...MATCH_TWO, reconciliationId: null })).toBe(true);
		expect(
			isOnlyGainingSavedId(MATCH_TWO, { ...MATCH_TWO, matchNumber: 1, reconciliationId: null })
		).toBe(false);
	});

	it('names where Back goes', () => {
		expect([START_LOCATION, MATCH_TWO].map(describeLocationForBackButton)).toEqual([
			'Home',
			'Match 2 links'
		]);
	});
});

describe('example links', () => {
	it('carries the example id there and back', () => {
		const exampleUrl = new URL(buildExampleUrl('bank'), 'https://example.com');

		expect(readExampleId(exampleUrl)).toBe('bank');
		expect(readLocationFromUrl(exampleUrl)).toEqual({ view: 'start' });
	});
});
