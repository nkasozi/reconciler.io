import { profileColumns } from '$lib/engine/columnRoles';
import type { DataTable } from '$lib/engine/types';
import type { TableOverview } from '$lib/ports/matchingEngine';

const PREVIEW_ROW_COUNT = 5;

/** Describes a table to the page, so the full rows never have to leave the engine. */
export function buildTableOverview(table: DataTable): TableOverview {
	const columnProfiles = profileColumns(table.columnNames, table.rows);
	return {
		fileName: table.fileName,
		sheetName: table.sheetName,
		rowCount: table.rows.length,
		columnNames: table.columnNames,
		columnRoles: columnProfiles.map((columnProfile) => columnProfile.effectiveRole),
		previewRows: table.rows.slice(0, PREVIEW_ROW_COUNT),
		skippedRowCount: table.skippedRowCount,
		detectedSystemName: table.detectedSystemName,
		dateOrder: table.dateOrder
	};
}
