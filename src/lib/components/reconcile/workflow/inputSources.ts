import { buildStageOutputTableId, type TableId } from '$lib/engine/workflowTypes';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { sortByStageNumber } from './stageDependencies';
import { labelForTable } from './workflowLabels';
import type { StageState, WorkflowFile } from './workflowModel';

export type InputSourceOption = {
	tableId: TableId;
	optionLabel: string;
	isStepResult: boolean;
	overview: TableOverview | null;
};

/** A match can read any file, and the results of matches that come before it. */
export function listInputSources(
	files: WorkflowFile[],
	stages: StageState[],
	beforeStageNumber: number
): InputSourceOption[] {
	const fileOptions = files.map((file) => ({
		tableId: file.tableId,
		optionLabel: `${file.fileLetter} · ${labelForTable(file.tableId, files, stages)}`,
		isStepResult: false,
		overview: file.overview
	}));

	const earlierStages = stages.filter((stage) => stage.stageNumber < beforeStageNumber);
	const stepOptions = sortByStageNumber(earlierStages).map((stage) => ({
		tableId: buildStageOutputTableId(stage.stageId),
		optionLabel: `Result of match ${stage.stageNumber}`,
		isStepResult: true,
		overview: stage.runSummary?.outputOverview ?? null
	}));

	return [...fileOptions, ...stepOptions];
}

export function describeSourceOption({ optionLabel, overview }: InputSourceOption): string {
	return overview ? `${optionLabel} (${overview.rowCount.toLocaleString()} rows)` : optionLabel;
}
