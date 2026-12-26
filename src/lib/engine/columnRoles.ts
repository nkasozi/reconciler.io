import { isAccountingAmount } from './amountParser';
import { parseFlexibleDate } from './dateParser';
import { findRoleForHeader } from './headerRoles';
import { isNumericRole, type ColumnRole } from './referenceData/headerNamesByRole';

/** Every ratio runs from 0 to 1. All but `filledRatio` are shares of the filled cells only. */
export type ColumnProfile = {
	columnIndex: number;
	columnName: string;
	headerRole: ColumnRole;
	effectiveRole: ColumnRole;
	filledRatio: number;
	amountRatio: number;
	dateRatio: number;
	distinctRatio: number;
	sampleValues: string[];
};

type ProfileWithoutEffectiveRole = Omit<ColumnProfile, 'effectiveRole'>;

const DEFAULT_MAXIMUM_ROWS_TO_SAMPLE = 2000;
const SAMPLE_VALUES_TO_KEEP = 5;

const MINIMUM_RATIO_TO_RECOGNISE_VALUES = 0.8;
// Compact dates such as 20240315 also read as amounts, so amounts must rule dates out.
const MAXIMUM_DATE_RATIO_FOR_AMOUNTS = 0.5;
// Debit and credit columns are often mostly blank, so sparse columns keep their header's role.
const SPARSE_FILLED_RATIO = 0.6;
const MINIMUM_DISTINCT_RATIO_FOR_NUMERIC_REFERENCES = 0.95;
const LONG_WHOLE_NUMBER_PATTERN = /^\d{5,}$/;

export function profileColumns(
	columnNames: string[],
	rows: string[][],
	maximumSampleSize = DEFAULT_MAXIMUM_ROWS_TO_SAMPLE
): ColumnProfile[] {
	const sampledRows = sampleRows(rows, maximumSampleSize);

	return columnNames.map((columnName, columnIndex) => {
		const columnValues = sampledRows.map((row) => row[columnIndex] ?? '');
		return profileColumn(columnName, columnIndex, columnValues);
	});
}

function sampleRows(rows: string[][], maximumSampleSize: number): string[][] {
	if (rows.length <= maximumSampleSize) return rows;

	const rowStep = Math.ceil(rows.length / maximumSampleSize);
	return rows.filter((_, rowIndex) => rowIndex % rowStep === 0);
}

function profileColumn(
	columnName: string,
	columnIndex: number,
	columnValues: string[]
): ColumnProfile {
	const filledValues = columnValues.filter((value) => value !== '');
	const amountCount = filledValues.filter(isAmountText).length;
	const dateCount = filledValues.filter(isDateText).length;
	const filledCountForDivision = Math.max(filledValues.length, 1);

	const profile: ProfileWithoutEffectiveRole = {
		columnIndex,
		columnName,
		headerRole: findRoleForHeader(columnName),
		filledRatio: filledValues.length / Math.max(columnValues.length, 1),
		amountRatio: amountCount / filledCountForDivision,
		dateRatio: dateCount / filledCountForDivision,
		distinctRatio: new Set(filledValues).size / filledCountForDivision,
		sampleValues: filledValues.slice(0, SAMPLE_VALUES_TO_KEEP)
	};

	return { ...profile, effectiveRole: decideEffectiveRole(profile) };
}

function isAmountText(cellText: string): boolean {
	return isAccountingAmount(cellText);
}

function isDateText(cellText: string): boolean {
	return parseFlexibleDate(cellText).isValidDate;
}

/** The header proposes a role; the values underneath it have the final say. */
function decideEffectiveRole(profile: ProfileWithoutEffectiveRole): ColumnRole {
	const { headerRole, filledRatio } = profile;
	if (headerRole === 'other') return inferRoleFromValues(profile);

	if (headerRole === 'date') {
		const canBeDate = looksLikeDates(profile) || filledRatio === 0;
		return canBeDate ? 'date' : 'other';
	}

	if (isNumericRole(headerRole)) {
		const canBeNumeric = looksLikeAmounts(profile) || filledRatio < SPARSE_FILLED_RATIO;
		return canBeNumeric ? headerRole : 'other';
	}

	return headerRole;
}

function inferRoleFromValues(profile: ProfileWithoutEffectiveRole): ColumnRole {
	if (looksLikeDates(profile)) return 'date';
	if (!looksLikeAmounts(profile)) return 'other';
	return looksLikeNumericReferences(profile) ? 'reference' : 'amount';
}

function looksLikeDates(profile: ProfileWithoutEffectiveRole): boolean {
	return (
		profile.dateRatio >= MINIMUM_RATIO_TO_RECOGNISE_VALUES &&
		profile.amountRatio < MINIMUM_RATIO_TO_RECOGNISE_VALUES
	);
}

function looksLikeAmounts(profile: ProfileWithoutEffectiveRole): boolean {
	return (
		profile.amountRatio >= MINIMUM_RATIO_TO_RECOGNISE_VALUES &&
		profile.dateRatio < MAXIMUM_DATE_RATIO_FOR_AMOUNTS
	);
}

/** Long whole numbers that almost never repeat are receipt or transaction numbers, not money. */
function looksLikeNumericReferences(profile: ProfileWithoutEffectiveRole): boolean {
	return (
		profile.distinctRatio > MINIMUM_DISTINCT_RATIO_FOR_NUMERIC_REFERENCES &&
		profile.sampleValues.every((value) => LONG_WHOLE_NUMBER_PATTERN.test(value))
	);
}
