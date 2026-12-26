import { runReconciliation } from './matchEngine';
import { suggestMatchPlan, type SuggestedPlan } from './planSuggester';
import { buildDefaultOutputColumns } from './stages/outputColumns';
import { applyRowFilter } from './stages/rowFilters';
import { buildStageOutputTable } from './stages/stageOutputTable';
import { stackTables, type LabelledTable } from './stages/tableStacking';
import { summarizeTable } from './stages/tableSummaries';
import type { DataTable, ReconciliationOutcome } from './types';
import {
	buildStageOutputTableId,
	listInputTableIds,
	type RowFilter,
	type StageInput,
	type TableId,
	type TableLabels,
	type WorkflowStage
} from './workflowTypes';

/** The tables actually compared, after filtering, stacking and adding up the stage's inputs. */
type EffectiveTables = {
	effectiveLeftTable: DataTable;
	effectiveRightTable: DataTable;
};

export type StageRunResult = EffectiveTables & {
	outcome: ReconciliationOutcome;
	outputTable: DataTable;
};

export type ChainedStageInputs = Pick<
	WorkflowStage,
	'stageId' | 'stageNumber' | 'leftInput' | 'rightInput'
>;

const FILE_EXTENSION_PATTERN = /\.[^.]+$/;

export function resolveStageInput(
	tablesById: Map<TableId, DataTable>,
	stageInput: StageInput
): DataTable {
	const labelledTables = listInputTableIds(stageInput).map((tableId) =>
		prepareInputTable(tablesById, tableId, stageInput.rowFilter)
	);
	const stackedTable = stackTables(labelledTables);

	const { summarize } = stageInput;
	const canSummarize = summarize !== null && summarize.groupByColumnIndexes.length > 0;
	return canSummarize ? summarizeTable(stackedTable, summarize) : stackedTable;
}

function prepareInputTable(
	tablesById: Map<TableId, DataTable>,
	tableId: TableId,
	rowFilter: RowFilter
): LabelledTable {
	const sourceTable = tablesById.get(tableId);
	if (!sourceTable) {
		throw new Error(
			'One of the inputs for this step is missing. Please run the earlier step first.'
		);
	}

	return {
		table: applyRowFilter(sourceTable, rowFilter),
		sourceLabel: sourceTable.fileName.replace(FILE_EXTENSION_PATTERN, '')
	};
}

export function suggestPlanForStageInputs(
	tablesById: Map<TableId, DataTable>,
	leftInput: StageInput,
	rightInput: StageInput
): EffectiveTables & { suggestedPlan: SuggestedPlan } {
	const effectiveLeftTable = resolveStageInput(tablesById, leftInput);
	const effectiveRightTable = resolveStageInput(tablesById, rightInput);

	return {
		suggestedPlan: suggestMatchPlan(effectiveLeftTable, effectiveRightTable),
		effectiveLeftTable,
		effectiveRightTable
	};
}

/** Also stores the result in `tablesById`, so that later stages can use it as an input. */
export function runWorkflowStage(
	tablesById: Map<TableId, DataTable>,
	stage: WorkflowStage,
	labels: TableLabels
): StageRunResult {
	const { stageId, stageNumber, plan } = stage;
	console.log(
		`[workflowRunner] Running step ${stageNumber}: ${labels.leftLabel} ↔ ${labels.rightLabel}`
	);

	const effectiveLeftTable = resolveStageInput(tablesById, stage.leftInput);
	const effectiveRightTable = resolveStageInput(tablesById, stage.rightInput);
	const outcome = runReconciliation(effectiveLeftTable, effectiveRightTable, plan);

	const outputTable = buildStageOutputTable({
		leftTable: effectiveLeftTable,
		rightTable: effectiveRightTable,
		outcome,
		outputColumns:
			stage.outputColumns ??
			buildDefaultOutputColumns(effectiveLeftTable, effectiveRightTable, labels, stageNumber),
		outputName: `Match ${stageNumber} result`
	});
	tablesById.set(buildStageOutputTableId(stageId), outputTable);

	return { effectiveLeftTable, effectiveRightTable, outcome, outputTable };
}

/** Matches the first two files, then matches each further file against the result so far. */
export function buildChainStageInputs(
	fileTableIds: TableId[],
	firstStageNumber: number
): ChainedStageInputs[] {
	const [firstTableId, ...laterTableIds] = fileTableIds;

	return laterTableIds.map((rightTableId, position) => {
		const stageNumber = firstStageNumber + position;
		const leftTableId =
			position === 0 ? firstTableId : buildStageOutputTableId(buildStageId(stageNumber - 1));

		return {
			stageId: buildStageId(stageNumber),
			stageNumber,
			leftInput: createWholeTableInput(leftTableId),
			rightInput: createWholeTableInput(rightTableId)
		};
	});
}

function buildStageId(stageNumber: number): string {
	return `stage-${stageNumber}`;
}

function createWholeTableInput(tableId: TableId): StageInput {
	return {
		tableId,
		rowFilter: 'all_rows',
		summarize: null
	};
}
