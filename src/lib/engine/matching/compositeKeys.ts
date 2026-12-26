import { buildNormalizedKeyPart, createRowReadContext, type RowReadContext } from '../fieldValues';
import type { DataTable, FieldRule, FileSide } from '../types';

/** The "unit separator" control character never appears in real cells, so parts cannot run together. */
export const KEY_PART_SEPARATOR = '\u001f';
export const BLANK_KEY = '';

/** Returns a blank key when any part is blank, so half-filled rows are never paired by accident. */
export function buildCompositeKey(context: RowReadContext, keyRules: FieldRule[]): string {
	const keyParts = keyRules.map((keyRule) => buildNormalizedKeyPart(context, keyRule));
	const hasBlankKeyPart = keyParts.length === 0 || keyParts.includes('');

	return hasBlankKeyPart ? BLANK_KEY : keyParts.join(KEY_PART_SEPARATOR);
}

export function buildRowKeys(table: DataTable, side: FileSide, keyRules: FieldRule[]): string[] {
	return table.rows.map((_, rowIndex) =>
		buildCompositeKey(createRowReadContext(table, side, rowIndex), keyRules)
	);
}

export function groupRowIndexesByKey(rowKeys: string[]): Map<string, number[]> {
	const rowIndexesByKey = new Map<string, number[]>();

	rowKeys.forEach((rowKey, rowIndex) => {
		if (rowKey === BLANK_KEY) return;

		const existingRowIndexes = rowIndexesByKey.get(rowKey);
		if (existingRowIndexes) existingRowIndexes.push(rowIndex);
		else rowIndexesByKey.set(rowKey, [rowIndex]);
	});

	return rowIndexesByKey;
}

/** Counts keys that repeat, not the rows that repeat them. */
export function countDuplicateKeys(rowKeys: string[]): number {
	const seenKeys = new Set<string>();
	const duplicateKeys = new Set<string>();

	for (const rowKey of rowKeys) {
		if (rowKey === BLANK_KEY) continue;
		if (seenKeys.has(rowKey)) duplicateKeys.add(rowKey);
		seenKeys.add(rowKey);
	}

	return duplicateKeys.size;
}
