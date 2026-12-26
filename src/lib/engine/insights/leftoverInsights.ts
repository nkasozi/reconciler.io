import { convertToCents } from '../amountParser';
import {
	createRowReadContext,
	readComparableAmount,
	readComparableDayNumber
} from '../fieldValues';
import { selectTableForSide } from '../ruleSources';
import type { FieldRule, FileSide } from '../types';
import { findLargest, type InsightContext, type MatchInsight } from './insightTypes';

type LeftoverRules = { amountRule: FieldRule; dateRule: FieldRule };
type Leftover = { amountInCents: number; dayNumber: number };

const LARGEST_WINDOW_WORTH_SUGGESTING_IN_DAYS = 45;
const MAXIMUM_LEFTOVERS_TO_EXAMINE = 5000;

/** Rehearses pairing leftovers by amount and date, to say how many rows a wider window would pair. */
export function findLeftoverInsights(context: InsightContext): MatchInsight[] {
	const allRules = [...context.plan.keyRules, ...context.plan.compareRules];
	const amountRule = allRules.find((rule) => rule.fieldKind === 'amount');
	const dateRule = allRules.find((rule) => rule.fieldKind === 'date');
	if (!amountRule || !dateRule) return [];

	const leftoverRules = { amountRule, dateRule };
	const dayGaps = measureGapsToClosestPartners(
		listReadableLeftovers(context, 'left', leftoverRules),
		listReadableLeftovers(context, 'right', leftoverRules)
	);
	if (dayGaps.length === 0) return [];

	return [
		{
			insightKind: 'leftovers_share_amounts',
			affectedRowCount: dayGaps.length,
			suggestedWindowDays: findLargest(dayGaps)
		}
	];
}

/** Skips rows without a date, and zero amounts, which pair with each other without meaning anything. */
function listReadableLeftovers(
	context: InsightContext,
	side: FileSide,
	{ amountRule, dateRule }: LeftoverRules
): Leftover[] {
	const table = selectTableForSide(context, side);
	const { onlyInLeft, onlyInRight } = context.outcome;
	const unpairedRows = side === 'left' ? onlyInLeft : onlyInRight;

	return unpairedRows.slice(0, MAXIMUM_LEFTOVERS_TO_EXAMINE).flatMap(({ rowIndex }) => {
		const readContext = createRowReadContext(table, side, rowIndex);
		const amount = readComparableAmount(readContext, amountRule);
		const dayNumber = readComparableDayNumber(readContext, dateRule);
		const hasAmount = amount !== null && amount !== 0;

		return hasAmount && dayNumber !== null
			? [{ amountInCents: convertToCents(amount), dayNumber }]
			: [];
	});
}

/** Each right leftover can be used once, exactly as in the real amount and date pass. */
function measureGapsToClosestPartners(
	leftLeftovers: Leftover[],
	rightLeftovers: Leftover[]
): number[] {
	const availableDaysByCents = groupDaysByCents(rightLeftovers);
	const dayGaps: number[] = [];

	for (const { amountInCents, dayNumber } of leftLeftovers) {
		const availableDays = availableDaysByCents.get(amountInCents);
		if (!availableDays || availableDays.length === 0) continue;

		const closestDay = findClosestDay(availableDays, dayNumber);
		const dayGap = Math.abs(closestDay - dayNumber);
		if (dayGap > LARGEST_WINDOW_WORTH_SUGGESTING_IN_DAYS) continue;

		availableDays.splice(availableDays.indexOf(closestDay), 1);
		dayGaps.push(dayGap);
	}

	return dayGaps;
}

function groupDaysByCents(leftovers: Leftover[]): Map<number, number[]> {
	const daysByCents = new Map<number, number[]>();

	for (const { amountInCents, dayNumber } of leftovers) {
		const existingDays = daysByCents.get(amountInCents);
		if (existingDays) existingDays.push(dayNumber);
		else daysByCents.set(amountInCents, [dayNumber]);
	}

	return daysByCents;
}

function findClosestDay(availableDays: number[], targetDay: number): number {
	return availableDays.reduce((closestDay, day) =>
		Math.abs(day - targetDay) < Math.abs(closestDay - targetDay) ? day : closestDay
	);
}
