import {
	explainPairing,
	explainRuleOutcome,
	explainUnpairedRow,
	type ExplanationContext
} from './resultExplanations';
import {
	applyMarksToCells,
	buildPlainCells,
	type CellMark,
	type GridCell
} from './results/gridCells';
import { categorizePairedRow, type ResultCategory } from './results/resultCategories';
import {
	doesReferenceContainText,
	listReferencesForView,
	type GridView,
	type RowReference
} from './results/rowReferences';
import { normalizeSearchText } from './results/rowSearch';
import { listColumnIndexesForSource, selectSourceForSide, selectTableForSide } from './ruleSources';
import type {
	FieldRule,
	FileSide,
	PairedRow,
	ReconciliationOutcome,
	RuleOutcome,
	UnpairedRow
} from './types';

export type GridRow = {
	rowKey: string;
	rowStatus: ResultCategory;
	leftRowNumber: number | null;
	rightRowNumber: number | null;
	leftCells: GridCell[] | null;
	rightCells: GridCell[] | null;
	reasons: string[];
};

export type ResultGridPage = {
	view: GridView;
	leftColumnNames: string[];
	rightColumnNames: string[];
	rows: GridRow[];
	totalRowCount: number;
	pageNumber: number;
};

export type GridContext = ExplanationContext & { outcome: ReconciliationOutcome };

type ExplainedOutcome = { rule: FieldRule; isMatch: boolean; explanation: string };

// The application layer calls this by position, so it stays until both sides change together.
// eslint-disable-next-line max-params
export function buildResultGridPage(
	context: GridContext,
	view: GridView,
	pageNumber: number,
	pageSize: number,
	searchText: string
): ResultGridPage {
	const matchingReferences = findMatchingReferences(context, view, searchText);
	const firstRowOnPage = pageNumber * pageSize;
	const rows = matchingReferences
		.slice(firstRowOnPage, firstRowOnPage + pageSize)
		.map((reference) => buildGridRow(context, reference));

	console.log(
		`[resultGrid] Built ${rows.length} of ${matchingReferences.length} rows for ${view.viewKind} view`
	);
	return {
		view,
		leftColumnNames: context.leftTable.columnNames,
		rightColumnNames: context.rightTable.columnNames,
		rows,
		totalRowCount: matchingReferences.length,
		pageNumber
	};
}

function findMatchingReferences(
	context: GridContext,
	view: GridView,
	searchText: string
): RowReference[] {
	const normalizedSearchText = normalizeSearchText(searchText);
	const allReferences = listReferencesForView(context, view);
	if (normalizedSearchText === '') return allReferences;

	return allReferences.filter((reference) =>
		doesReferenceContainText(context, reference, normalizedSearchText)
	);
}

function buildGridRow(context: GridContext, reference: RowReference): GridRow {
	switch (reference.referenceKind) {
		case 'paired':
			return buildPairedGridRow(context, reference.pairedRow);
		case 'unpaired':
			return buildUnpairedGridRow(context, reference.unpairedRow, reference.side);
	}
}

function buildPairedGridRow(context: GridContext, pairedRow: PairedRow): GridRow {
	const { leftRowIndex, rightRowIndex } = pairedRow;
	const explainedOutcomes = pairedRow.ruleOutcomes.flatMap((ruleOutcome) =>
		explainOutcome(context, ruleOutcome)
	);
	const differenceReasons = explainedOutcomes
		.filter((explainedOutcome) => !explainedOutcome.isMatch)
		.map((explainedOutcome) => explainedOutcome.explanation);

	return {
		rowKey: `pair-${leftRowIndex}-${rightRowIndex}`,
		rowStatus: categorizePairedRow(pairedRow),
		leftRowNumber: leftRowIndex + 1,
		rightRowNumber: rightRowIndex + 1,
		leftCells: buildComparedCells(context, 'left', leftRowIndex, explainedOutcomes),
		rightCells: buildComparedCells(context, 'right', rightRowIndex, explainedOutcomes),
		reasons: [...differenceReasons, explainPairing(context, pairedRow)]
	};
}

function explainOutcome(context: GridContext, ruleOutcome: RuleOutcome): ExplainedOutcome[] {
	const rule = [...context.plan.keyRules, ...context.plan.compareRules].find(
		(candidateRule) => candidateRule.ruleId === ruleOutcome.ruleId
	);
	if (!rule) return [];

	return [
		{
			rule,
			isMatch: ruleOutcome.isMatch,
			explanation: explainRuleOutcome(context, rule, ruleOutcome)
		}
	];
}

function buildComparedCells(
	context: GridContext,
	side: FileSide,
	rowIndex: number,
	explainedOutcomes: ExplainedOutcome[]
): GridCell[] {
	const marks = explainedOutcomes.map(
		({ rule, isMatch, explanation }): CellMark => ({
			columnIndexes: listColumnIndexesForSource(selectSourceForSide(rule, side)),
			cellState: isMatch ? 'agrees' : 'differs',
			explanation
		})
	);
	return buildMarkedCells(context, side, rowIndex, marks);
}

function buildMarkedCells(
	context: GridContext,
	side: FileSide,
	rowIndex: number,
	marks: CellMark[]
): GridCell[] {
	const table = selectTableForSide(context, side);
	return applyMarksToCells(buildPlainCells(table.rows[rowIndex], table.columnNames.length), marks);
}

function buildUnpairedGridRow(
	context: GridContext,
	unpairedRow: UnpairedRow,
	side: FileSide
): GridRow {
	const { rowIndex } = unpairedRow;
	const isLeft = side === 'left';
	const explanation = explainUnpairedRow(context, unpairedRow, side);
	const marks = context.plan.keyRules.map(
		(keyRule): CellMark => ({
			columnIndexes: listColumnIndexesForSource(selectSourceForSide(keyRule, side)),
			cellState: 'unpaired_key',
			explanation
		})
	);
	const cells = buildMarkedCells(context, side, rowIndex, marks);

	return {
		rowKey: `${side}-${rowIndex}`,
		rowStatus: isLeft ? 'only_left' : 'only_right',
		leftRowNumber: isLeft ? rowIndex + 1 : null,
		rightRowNumber: isLeft ? null : rowIndex + 1,
		leftCells: isLeft ? cells : null,
		rightCells: isLeft ? null : cells,
		reasons: [explanation]
	};
}
