import { describe, expect, it } from 'vitest';
import { stageAt } from './gatheringRecords';

describe('stageAt', () => {
	it('goes through the three stages in order', () => {
		expect([0, 0.5, 1].map(stageAt)).toEqual(['drop', 'match', 'chase']);
	});
});
