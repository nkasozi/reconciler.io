import type { ColumnSource, DataTable } from './types';
import {
	buildChainStageInputs,
	runWorkflowStage,
	suggestPlanForStageInputs
} from './workflowRunner';
import type { TableId, WorkflowStage } from './workflowTypes';

export function buildTable(columnNames: string[], rows: string[][]): DataTable {
	return {
		fileName: 'test.csv',
		sheetName: null,
		columnNames,
		rows,
		skippedRowCount: 0,
		detectedSystemName: null,
		dateOrder: 'day_first'
	};
}

export function column(columnIndex: number): ColumnSource {
	return { sourceKind: 'column', columnIndex };
}

export function requireTable(tablesById: Map<TableId, DataTable>, tableId: TableId): DataTable {
	const table = tablesById.get(tableId);
	if (!table) throw new Error(`Expected a table called ${tableId}`);
	return table;
}

/** Suggests and runs a match for each further file, the way the app does for a chain of files. */
export function runChain(
	tablesById: Map<TableId, DataTable>,
	fileTableIds: TableId[],
	fileLetters: string[]
): WorkflowStage[] {
	const stages: WorkflowStage[] = [];

	for (const chainedStage of buildChainStageInputs(fileTableIds, 1)) {
		const { suggestedPlan } = suggestPlanForStageInputs(
			tablesById,
			chainedStage.leftInput,
			chainedStage.rightInput
		);
		const stage: WorkflowStage = {
			...chainedStage,
			plan: suggestedPlan.plan,
			outputColumns: null
		};
		const leftLabel =
			chainedStage.stageNumber === 1 ? fileLetters[0] : `Match ${chainedStage.stageNumber - 1}`;

		runWorkflowStage(tablesById, stage, {
			leftLabel,
			rightLabel: fileLetters[chainedStage.stageNumber]
		});
		stages.push(stage);
	}

	return stages;
}
