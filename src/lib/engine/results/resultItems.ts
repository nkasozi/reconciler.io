import { describeRuleLabel } from '../planDescriber';
import { selectTableForSide } from '../ruleSources';
import type {
	DataTable,
	FileSide,
	MatchPlan,
	PairedRow,
	ReconciliationOutcome,
	RuleOutcome,
	UnpairedRow
} from '../types';
import { pickImportantColumnIndexes } from './importantColumns';
import { UNPAIRED_REASON_LABELS } from './resultCategories';

export type ResultViewContext = {
	leftTable: DataTable;
	rightTable: DataTable;
	plan: MatchPlan;
	outcome: ReconciliationOutcome;
};

export type ResultFieldLine = {
	fieldLabel: string;
	leftValue: string;
	rightValue: string | null;
	isMatch: boolean;
	differenceText: string;
};

export type ResultItem = {
	itemTitle: string;
	badgeText: string;
	leftRowNumber: number | null;
	rightRowNumber: number | null;
	fieldLines: ResultFieldLine[];
};

export function buildPairedItem(context: ResultViewContext, pairedRow: PairedRow): ResultItem {
	const { leftRowIndex, rightRowIndex, ruleOutcomes } = pairedRow;
	const fieldLines = ruleOutcomes.map((ruleOutcome) =>
		buildComparedFieldLine(context, ruleOutcome)
	);

	return {
		itemTitle: readLeftKeyText(context, leftRowIndex) || `Row ${leftRowIndex + 1}`,
		badgeText: describePairing(pairedRow, fieldLines),
		leftRowNumber: leftRowIndex + 1,
		rightRowNumber: rightRowIndex + 1,
		fieldLines
	};
}

function buildComparedFieldLine(
	{ plan, leftTable, rightTable }: ResultViewContext,
	ruleOutcome: RuleOutcome
): ResultFieldLine {
	const rule = [...plan.keyRules, ...plan.compareRules].find(
		(candidateRule) => candidateRule.ruleId === ruleOutcome.ruleId
	);

	return {
		fieldLabel: rule ? describeRuleLabel(rule, leftTable, rightTable) : ruleOutcome.ruleId,
		leftValue: ruleOutcome.leftDisplayValue,
		rightValue: ruleOutcome.rightDisplayValue,
		isMatch: ruleOutcome.isMatch,
		differenceText: ruleOutcome.differenceDescription
	};
}

function readLeftKeyText({ plan, leftTable }: ResultViewContext, leftRowIndex: number): string {
	const firstKeySource = plan.keyRules[0]?.leftSource;
	return firstKeySource?.sourceKind === 'column'
		? leftTable.rows[leftRowIndex][firstKeySource.columnIndex]
		: '';
}

function describePairing(pairedRow: PairedRow, fieldLines: ResultFieldLine[]): string {
	if (pairedRow.matchMethod === 'amount_and_date') {
		return 'Paired by amount and date. Please check';
	}
	if (pairedRow.pairStatus === 'matched') return 'Matched';

	const differingLabels = fieldLines
		.filter((fieldLine) => !fieldLine.isMatch)
		.map((fieldLine) => fieldLine.fieldLabel);
	return `Different: ${differingLabels.join(', ')}`;
}

export function buildUnpairedItem(
	context: ResultViewContext,
	unpairedRow: UnpairedRow,
	side: FileSide
): ResultItem {
	const { rowIndex, unpairedReason } = unpairedRow;
	const rowNumber = rowIndex + 1;
	const fieldLines = buildUnpairedFieldLines(selectTableForSide(context, side), rowIndex);
	const firstFilledLine = fieldLines.find((fieldLine) => fieldLine.leftValue !== '');

	return {
		itemTitle: firstFilledLine?.leftValue ?? `Row ${rowNumber}`,
		badgeText: UNPAIRED_REASON_LABELS[unpairedReason],
		leftRowNumber: side === 'left' ? rowNumber : null,
		rightRowNumber: side === 'right' ? rowNumber : null,
		fieldLines
	};
}

/** There is nothing to compare with, so the row's own values always go in `leftValue`. */
function buildUnpairedFieldLines(table: DataTable, rowIndex: number): ResultFieldLine[] {
	return pickImportantColumnIndexes(table).map((columnIndex) => ({
		fieldLabel: table.columnNames[columnIndex],
		leftValue: table.rows[rowIndex][columnIndex] ?? '',
		rightValue: null,
		isMatch: true,
		differenceText: ''
	}));
}
