import { describe, expect, it } from 'vitest';
import type { FieldRule, MatchPlan } from '$lib/engine/types';
import { buildEmptyPlan } from '../workflow/stageCreation';
import {
	canPairLeftoversByAmount,
	setLeftoverDateWindow,
	setLeftoverPairing
} from './leftoverPairing';

const amountRule = { ruleId: 'r1', fieldKind: 'amount' } as FieldRule;
const dateRule = { ruleId: 'r2', fieldKind: 'date' } as FieldRule;

describe('pairing leftovers by amount', () => {
	it('needs an amount and a date, whatever they are linked for', () => {
		const amountOnlyPlan: MatchPlan = { ...buildEmptyPlan(), keyRules: [amountRule] };

		expect(canPairLeftoversByAmount(amountOnlyPlan)).toBe(false);
		expect(canPairLeftoversByAmount({ ...amountOnlyPlan, compareRules: [dateRule] })).toBe(true);
	});

	it('changes one setting and leaves the rest of the plan alone', () => {
		const plan = buildEmptyPlan();

		expect(setLeftoverPairing(plan, true)).toEqual({
			...plan,
			fallbackMatching: { ...plan.fallbackMatching, isEnabled: true }
		});
	});

	it('treats blank, negative or unreadable days as the same day', () => {
		const daysAfterTyping = (typedDays: string): number =>
			setLeftoverDateWindow(buildEmptyPlan(), typedDays).fallbackMatching.dateWindowDays;

		expect(['7', '', '-2', 'abc'].map(daysAfterTyping)).toEqual([7, 0, 0, 0]);
	});
});
