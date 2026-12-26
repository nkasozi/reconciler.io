import { describe, expect, it } from 'vitest';
import { createLatestRequestTracker } from './latestRequestTracker';

describe('tracking the latest request', () => {
	it('marks an earlier request for the same key as out of date', () => {
		const requestTracker = createLatestRequestTracker();

		const isFirstLatest = requestTracker.begin('match-1');
		const isSecondLatest = requestTracker.begin('match-1');

		expect(isFirstLatest()).toBe(false);
		expect(isSecondLatest()).toBe(true);
	});

	it('keeps different keys apart', () => {
		const requestTracker = createLatestRequestTracker();

		const isMatchOneLatest = requestTracker.begin('match-1');
		requestTracker.begin('match-2');

		expect(isMatchOneLatest()).toBe(true);
	});
});
