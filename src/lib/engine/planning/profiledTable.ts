import { profileColumns, type ColumnProfile } from '../columnRoles';
import type { ColumnRole } from '../referenceData/headerNamesByRole';
import type { DataTable } from '../types';

/** A table together with what its columns appear to hold, worked out once and shared by every step. */
export type ProfiledTable = {
	table: DataTable;
	profiles: ColumnProfile[];
};

/** Ignores empty columns, unless that would leave nothing to suggest a plan from. */
export function profileTable(table: DataTable): ProfiledTable {
	const allProfiles = profileColumns(table.columnNames, table.rows);
	const filledProfiles = allProfiles.filter((profile) => profile.filledRatio > 0);

	return { table, profiles: filledProfiles.length > 0 ? filledProfiles : allProfiles };
}

export function findProfileWithRole(
	profiles: ColumnProfile[],
	columnRole: ColumnRole
): ColumnProfile | undefined {
	return profiles.find((profile) => profile.effectiveRole === columnRole);
}
