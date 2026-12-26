import type { ColumnProfile } from '../columnRoles';
import { listColumnIndexesForSource, selectSourceForSide } from '../ruleSources';
import { normalizeHeaderName } from '../textNormalization';
import type { DataTable, FieldKind, FieldRule, FileSide } from '../types';
import { buildRuleForColumns } from './fieldRules';
import type { ProfiledTable } from './profiledTable';

const MAXIMUM_SAME_NAME_RULES = 8;
const MINIMUM_AMOUNT_RATIO = 0.8;

/** Suggests comparing columns with the same name in both files that no other rule uses yet. */
export function buildSameNameColumnRules(
	left: ProfiledTable,
	right: ProfiledTable,
	existingRules: FieldRule[]
): FieldRule[] {
	const usedColumnNames = new Set([
		...listUsedColumnNames(left.table, 'left', existingRules),
		...listUsedColumnNames(right.table, 'right', existingRules)
	]);
	const rightProfileByName = new Map(
		right.profiles.map((profile) => [normalizeHeaderName(profile.columnName), profile])
	);

	return left.profiles
		.flatMap((leftProfile) => {
			const normalizedName = normalizeHeaderName(leftProfile.columnName);
			const rightProfile = rightProfileByName.get(normalizedName);
			const canCompare = !usedColumnNames.has(normalizedName) && isWorthComparing(leftProfile);

			return rightProfile && canCompare ? [{ leftProfile, rightProfile }] : [];
		})
		.slice(0, MAXIMUM_SAME_NAME_RULES)
		.map(({ leftProfile, rightProfile }, position) =>
			buildRuleForColumns({
				ruleId: `extra-${position + 1}`,
				fieldKind: chooseFieldKind(leftProfile, rightProfile),
				leftProfile,
				rightProfile
			})
		);
}

/** Running balances differ as soon as one row is missing, so comparing them only adds noise. */
function isWorthComparing(profile: ColumnProfile): boolean {
	return profile.effectiveRole !== 'balance' && profile.filledRatio > 0;
}

function chooseFieldKind(leftProfile: ColumnProfile, rightProfile: ColumnProfile): FieldKind {
	const areBothAmounts =
		leftProfile.amountRatio >= MINIMUM_AMOUNT_RATIO &&
		rightProfile.amountRatio >= MINIMUM_AMOUNT_RATIO;
	if (areBothAmounts) return 'amount';

	return leftProfile.effectiveRole === 'date' ? 'date' : 'text';
}

function listUsedColumnNames(table: DataTable, side: FileSide, rules: FieldRule[]): string[] {
	return rules
		.flatMap((rule) => listColumnIndexesForSource(selectSourceForSide(rule, side)))
		.map((columnIndex) => normalizeHeaderName(table.columnNames[columnIndex]));
}
