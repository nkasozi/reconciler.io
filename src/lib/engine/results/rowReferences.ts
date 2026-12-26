import { selectTableForSide } from '../ruleSources';
import type { DataTable, FileSide, PairedRow, ReconciliationOutcome, UnpairedRow } from '../types';
import { selectPairedRows, type ResultCategory } from './resultCategories';
import { doesAnyRowContainText } from './rowSearch';

export type GridView =
	| { viewKind: 'pairs'; category: ResultCategory | 'all' }
	| { viewKind: 'file'; side: FileSide };

/** Points at one line of the results, so a page can be chosen before any cell is built. */
export type RowReference =
	| { referenceKind: 'paired'; pairedRow: PairedRow }
	| { referenceKind: 'unpaired'; unpairedRow: UnpairedRow; side: FileSide };

type ComparedTables = { leftTable: DataTable; rightTable: DataTable };
type ReferenceSource = ComparedTables & { outcome: ReconciliationOutcome };

// Whatever needs a decision comes first; rows that already agree come last.
const CATEGORY_ORDER_FOR_ALL: ResultCategory[] = [
	'needs_review',
	'only_left',
	'only_right',
	'matched'
];

export function listReferencesForView(source: ReferenceSource, view: GridView): RowReference[] {
	switch (view.viewKind) {
		case 'file':
			return listReferencesInFileOrder(source, view.side);
		case 'pairs': {
			const categories = view.category === 'all' ? CATEGORY_ORDER_FOR_ALL : [view.category];
			return categories.flatMap((category) => listReferencesForCategory(source.outcome, category));
		}
	}
}

function listReferencesForCategory(
	outcome: ReconciliationOutcome,
	category: ResultCategory
): RowReference[] {
	switch (category) {
		case 'only_left':
			return outcome.onlyInLeft.map((unpairedRow) => createUnpairedReference(unpairedRow, 'left'));
		case 'only_right':
			return outcome.onlyInRight.map((unpairedRow) =>
				createUnpairedReference(unpairedRow, 'right')
			);
		case 'needs_review':
		case 'matched':
			return selectPairedRows(outcome, category).map(createPairedReference);
	}
}

function createPairedReference(pairedRow: PairedRow): RowReference {
	return { referenceKind: 'paired', pairedRow };
}

function createUnpairedReference(unpairedRow: UnpairedRow, side: FileSide): RowReference {
	return { referenceKind: 'unpaired', unpairedRow, side };
}

function listReferencesInFileOrder(source: ReferenceSource, side: FileSide): RowReference[] {
	const { pairedRows, onlyInLeft, onlyInRight } = source.outcome;
	const unpairedRows = side === 'left' ? onlyInLeft : onlyInRight;
	const referenceByRowIndex = new Map<number, RowReference>();

	for (const pairedRow of pairedRows) {
		const rowIndex = side === 'left' ? pairedRow.leftRowIndex : pairedRow.rightRowIndex;
		referenceByRowIndex.set(rowIndex, createPairedReference(pairedRow));
	}
	for (const unpairedRow of unpairedRows) {
		referenceByRowIndex.set(unpairedRow.rowIndex, createUnpairedReference(unpairedRow, side));
	}

	return selectTableForSide(source, side)
		.rows.map((_, rowIndex) => referenceByRowIndex.get(rowIndex))
		.filter((reference) => reference !== undefined);
}

/** A pair is found by text from either of its rows. */
export function doesReferenceContainText(
	tables: ComparedTables,
	reference: RowReference,
	normalizedSearchText: string
): boolean {
	return doesAnyRowContainText(listReferencedRows(tables, reference), normalizedSearchText);
}

function listReferencedRows(tables: ComparedTables, reference: RowReference): string[][] {
	switch (reference.referenceKind) {
		case 'paired':
			return [
				tables.leftTable.rows[reference.pairedRow.leftRowIndex],
				tables.rightTable.rows[reference.pairedRow.rightRowIndex]
			];
		case 'unpaired':
			return [selectTableForSide(tables, reference.side).rows[reference.unpairedRow.rowIndex]];
	}
}
