import {
	isStageOutputTableId,
	listInputTableIds,
	type StageInput,
	type TableId,
	type TableLabels
} from '$lib/engine/workflowTypes';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { findProducingStage } from './stageDependencies';
import type { StageState, WorkflowFile } from './workflowModel';

const MAXIMUM_LABEL_LENGTH = 22;

export function shortFileName(overview: TableOverview): string {
	const nameWithoutExtension = overview.fileName.replace(/\.[^.]+$/, '');
	const preferredName = overview.detectedSystemName ?? nameWithoutExtension;
	if (preferredName.length <= MAXIMUM_LABEL_LENGTH) return preferredName;

	return `${preferredName.slice(0, MAXIMUM_LABEL_LENGTH - 1)}…`;
}

function labelForFile(tableId: TableId, files: WorkflowFile[]): string {
	const matchingFile = files.find((file) => file.tableId === tableId);
	if (!matchingFile) return 'File';

	const baseName = shortFileName(matchingFile.overview);
	const isNameShared = files.filter((file) => shortFileName(file.overview) === baseName).length > 1;
	return isNameShared ? `${baseName} (${matchingFile.fileLetter})` : baseName;
}

export function labelForTable(
	tableId: TableId,
	files: WorkflowFile[],
	stages: StageState[]
): string {
	if (!isStageOutputTableId(tableId)) return labelForFile(tableId, files);

	const producingStage = findProducingStage(stages, tableId);
	return producingStage ? `Match ${producingStage.stageNumber}` : 'Earlier match';
}

function labelForFilteredResult(
	stageInput: StageInput,
	files: WorkflowFile[],
	stages: StageState[]
): string {
	const resultLabel = labelForTable(stageInput.tableId, files, stages);
	const producingStage = findProducingStage(stages, stageInput.tableId);
	if (!producingStage) return resultLabel;

	switch (stageInput.rowFilter) {
		case 'only_left':
			return `${labelForInput(producingStage.leftInput, files, stages)} leftovers`;
		case 'only_right':
			return `${labelForInput(producingStage.rightInput, files, stages)} leftovers`;
		case 'all_unmatched':
			return `${resultLabel} leftovers`;
		case 'rows_needing_review':
			return `${resultLabel} problems`;
		case 'matched_rows':
			return `${resultLabel} matched rows`;
		case 'paired_rows':
			return `${resultLabel} paired rows`;
		case 'all_rows':
			return resultLabel;
	}
}

export function labelForInput(
	stageInput: StageInput,
	files: WorkflowFile[],
	stages: StageState[]
): string {
	const [, ...stackedTableIds] = listInputTableIds(stageInput);
	const combinedLabel = [
		labelForFilteredResult(stageInput, files, stages),
		...stackedTableIds.map((tableId) => labelForTable(tableId, files, stages))
	].join(' + ');

	return stageInput.summarize ? `${combinedLabel} (added up)` : combinedLabel;
}

export function labelsForStage(
	stage: StageState,
	files: WorkflowFile[],
	stages: StageState[]
): TableLabels {
	const leftLabel = labelForInput(stage.leftInput, files, stages);
	const rightLabel = labelForInput(stage.rightInput, files, stages);
	if (leftLabel !== rightLabel) return { leftLabel, rightLabel };

	return {
		leftLabel: `${leftLabel} (1)`,
		rightLabel: `${rightLabel} (2)`
	};
}
