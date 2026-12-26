import { normalizeHeaderName } from './textNormalization';
import type { TableId } from './workflowTypes';

export type ArrangeableTable = { tableId: TableId; columnNames: string[] };

// Exports from one system can gain or lose a column between versions, so a few may differ.
const MINIMUM_SHARED_COLUMN_SHARE = 0.8;

/** Puts files with the same layout on one side, such as three statements from the same bank. */
export function groupLookAlikeTables(tables: ArrangeableTable[]): TableId[][] {
	const groups = groupTablesByLayout(tables);

	// If every file looks alike there would be nothing to match against, so each gets its own side.
	const isOneKindOfFile = groups.length === 1;
	const arrangedGroups = isOneKindOfFile ? tables.map((table) => [table]) : groups;

	console.log(`[autoArrange] ${tables.length} files arranged into ${arrangedGroups.length} sides`);
	return arrangedGroups.map((group) => group.map((table) => table.tableId));
}

function groupTablesByLayout(tables: ArrangeableTable[]): ArrangeableTable[][] {
	const groups: ArrangeableTable[][] = [];

	for (const table of tables) {
		const matchingGroup = groups.find(([firstTable]) => haveSameLayout(firstTable, table));
		if (matchingGroup) matchingGroup.push(table);
		else groups.push([table]);
	}

	return groups;
}

function haveSameLayout(firstTable: ArrangeableTable, secondTable: ArrangeableTable): boolean {
	const firstNames = new Set(firstTable.columnNames.map(normalizeHeaderName));
	const secondNames = new Set(secondTable.columnNames.map(normalizeHeaderName));

	const sharedNameCount = [...firstNames].filter((name) => secondNames.has(name)).length;
	const widestColumnCount = Math.max(firstNames.size, secondNames.size, 1);

	return sharedNameCount / widestColumnCount >= MINIMUM_SHARED_COLUMN_SHARE;
}
