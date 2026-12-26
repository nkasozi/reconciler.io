import { describe, expect, it } from 'vitest';
import { describePrice, PLANS } from './plans';

const [FREE_PLAN, PRO_PLAN] = PLANS;

describe('describePrice', () => {
	it('charges for ten months when billed yearly', () => {
		expect(describePrice(PRO_PLAN, false)).toEqual({ amount: '$3', period: 'a month' });
		expect(describePrice(PRO_PLAN, true)).toEqual({ amount: '$30', period: 'a year' });
	});

	it('keeps the free plan free however it is billed', () => {
		expect(describePrice(FREE_PLAN, true)).toEqual(describePrice(FREE_PLAN, false));
	});
});
