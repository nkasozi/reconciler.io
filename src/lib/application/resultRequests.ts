import { buildWorkflowReportSheets, type StageExportInput } from '$lib/engine/resultExporter';
import { buildResultGridPage } from '$lib/engine/resultGrid';
import { buildResultPage } from '$lib/engine/resultViews';
import { buildStageOutputTableId, type TableLabels } from '$lib/engine/workflowTypes';
import type { EngineRequestOfType, EngineResponseOfType } from '$lib/ports/matchingEngine';
import type { WorkbookWriter } from '$lib/ports/workbookWriter';
import { buildViewContext, requireCompletedStage, type EngineMemory } from './engineMemory';

export function readResultGrid(
	memory: EngineMemory,
	{ stageId, view, pageNumber, pageSize, searchText }: EngineRequestOfType<'get_result_grid'>
): EngineResponseOfType<'result_grid'> {
	const completedStage = requireCompletedStage(memory, stageId);
	const gridContext = {
		...buildViewContext(completedStage),
		labels: completedStage.labels
	};
	return {
		responseType: 'result_grid',
		gridPage: buildResultGridPage(gridContext, view, pageNumber, pageSize, searchText)
	};
}

export function readResultPage(
	memory: EngineMemory,
	{ stageId, category, pageNumber, pageSize, searchText }: EngineRequestOfType<'get_result_page'>
): EngineResponseOfType<'result_page'> {
	const viewContext = buildViewContext(requireCompletedStage(memory, stageId));
	return {
		responseType: 'result_page',
		page: buildResultPage(viewContext, category, pageNumber, pageSize, searchText)
	};
}

/** Exports the steps that have run and leaves out the ones that have not. */
export function exportExcel(
	memory: EngineMemory,
	{ stageExports }: EngineRequestOfType<'export_excel'>,
	writeWorkbook: WorkbookWriter
): EngineResponseOfType<'excel_ready'> {
	const exportInputs = stageExports.flatMap(({ stageId, labels }) =>
		buildStageExportInput(memory, stageId, labels)
	);
	if (exportInputs.length === 0) throw new Error('Please run a step first.');

	return {
		responseType: 'excel_ready',
		workbookBytes: writeWorkbook(buildWorkflowReportSheets(exportInputs))
	};
}

function buildStageExportInput(
	{ tablesById, completedStagesById }: EngineMemory,
	stageId: string,
	labels: TableLabels
): StageExportInput[] {
	const completedStage = completedStagesById.get(stageId);
	if (!completedStage) return [];

	return [
		{
			context: buildViewContext(completedStage),
			labels,
			outputTable: tablesById.get(buildStageOutputTableId(stageId)) ?? null,
			stageNumber: completedStage.stage.stageNumber
		}
	];
}
