import type { ColumnProfile } from '../columnRoles';
import type { DataTable, FieldRule } from '../types';
import { buildRuleForColumns } from './fieldRules';
import { findProfileWithRole, type ProfiledTable } from './profiledTable';
import { chooseBestCorrespondingDateRule } from './ruleAgreement';

const MAXIMUM_DATE_COLUMNS_PER_FILE = 4;
const STATEMENT_SYSTEM_PATTERN = /statement|m-pesa|mobile money/i;
// Banks post transactions a few days after the books record them, for example over a weekend.
const STATEMENT_DATE_TOLERANCE_DAYS = 3;

const MINIMUM_ROWS_TO_PAIR_BY_DATE_ALONE = 2;
const MINIMUM_DISTINCT_RATIO_TO_PAIR_BY_DATE_ALONE = 0.95;

export function suggestDateRule(
	left: ProfiledTable,
	right: ProfiledTable,
	referenceKeyRules: FieldRule[]
): FieldRule | null {
	const isEitherFileStatement = isStatement(left.table) || isStatement(right.table);
	const dateToleranceDays = isEitherFileStatement ? STATEMENT_DATE_TOLERANCE_DAYS : 0;

	const candidateDateRules = listDateColumns(left).flatMap((leftProfile) =>
		listDateColumns(right).map((rightProfile) =>
			buildRuleForColumns(
				{
					ruleId: 'date',
					fieldKind: 'date',
					leftProfile,
					rightProfile
				},
				{ dateToleranceDays }
			)
		)
	);

	return chooseBestCorrespondingDateRule(
		left.table,
		right.table,
		referenceKeyRules,
		candidateDateRules
	);
}

function isStatement(table: DataTable): boolean {
	return STATEMENT_SYSTEM_PATTERN.test(table.detectedSystemName ?? '');
}

function listDateColumns({ profiles }: ProfiledTable): ColumnProfile[] {
	return profiles
		.filter((profile) => profile.effectiveRole === 'date')
		.slice(0, MAXIMUM_DATE_COLUMNS_PER_FILE);
}

/** True when nearly every row has its own date, as in one-line-per-day totals. */
export function canPairByDateAlone(left: ProfiledTable, right: ProfiledTable): boolean {
	return hasOneRowPerDate(left) && hasOneRowPerDate(right);
}

function hasOneRowPerDate({ table, profiles }: ProfiledTable): boolean {
	const hasEnoughRows = table.rows.length >= MINIMUM_ROWS_TO_PAIR_BY_DATE_ALONE;
	const distinctRatio = findProfileWithRole(profiles, 'date')?.distinctRatio ?? 0;

	return hasEnoughRows && distinctRatio >= MINIMUM_DISTINCT_RATIO_TO_PAIR_BY_DATE_ALONE;
}
