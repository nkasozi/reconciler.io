import type { ResultCategory } from '$lib/engine/results/resultCategories';
import {
	buildStageOutputTableId,
	listInputTableIds,
	type RowFilter,
	type StageInput,
	type TableId
} from '$lib/engine/workflowTypes';
import { listStageTableIds } from '../workflow/stageDependencies';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';

export type DraggedFile = {
	cardKind: 'file';
	tableId: TableId;
	cardLabel: string;
	fileLetter: string;
};

export type DraggedPile = {
	cardKind: 'pile';
	stageId: string;
	rowFilter: RowFilter;
	cardLabel: string;
	category: ResultCategory | null;
	rowCount: number;
};

export type DraggedCard = DraggedFile | DraggedPile;

export type BoardCommand =
	| { commandKind: 'match'; leftInput: StageInput; rightInput: StageInput }
	| { commandKind: 'combine'; tableId: TableId; intoTableId: TableId }
	| { commandKind: 'match_with_new_file'; leftInput: StageInput };

export type StageSide = {
	stageId: string;
	side: 'leftInput' | 'rightInput';
};

export function wholeTableInput(tableId: TableId): StageInput {
	return {
		tableId,
		rowFilter: 'all_rows',
		summarize: null
	};
}

function buildDraggedInput(draggedCard: DraggedCard): StageInput {
	switch (draggedCard.cardKind) {
		case 'file':
			return wholeTableInput(draggedCard.tableId);
		case 'pile':
			return {
				tableId: buildStageOutputTableId(draggedCard.stageId),
				rowFilter: draggedCard.rowFilter,
				summarize: null
			};
	}
}

/** Skips matches that already use the file, so it is never compared against itself. */
export function findInputsThatCanAbsorb(
	stages: StageState[],
	tableId: TableId,
	intoTableId: TableId
): StageSide[] {
	return stages.flatMap((stage) => {
		if (listStageTableIds(stage).includes(tableId)) return [];

		return (['leftInput', 'rightInput'] as const)
			.filter((side) => listInputTableIds(stage[side]).includes(intoTableId))
			.map((side) => ({ stageId: stage.stageId, side }));
	});
}

/** A dragged pile leads the new match. A dragged file joins whatever it was dropped on. */
function buildMatchCommand(draggedCard: DraggedCard, targetTableId: TableId): BoardCommand {
	const draggedInput = buildDraggedInput(draggedCard);
	const targetInput = wholeTableInput(targetTableId);

	switch (draggedCard.cardKind) {
		case 'file':
			return {
				commandKind: 'match',
				leftInput: targetInput,
				rightInput: draggedInput
			};
		case 'pile':
			return {
				commandKind: 'match',
				leftInput: draggedInput,
				rightInput: targetInput
			};
	}
}

function buildCombineCommand(draggedCard: DraggedCard, intoTableId: TableId): BoardCommand | null {
	if (draggedCard.cardKind !== 'file') return null;

	return {
		commandKind: 'combine',
		tableId: draggedCard.tableId,
		intoTableId
	};
}

/** Reads the keys that `listDropChoices` writes: `choice|target|id`. */
export function interpretDrop(draggedCard: DraggedCard, dropKey: string): BoardCommand | null {
	const [choiceKind, targetKind, ...targetIdParts] = dropKey.split('|');
	const targetId = targetIdParts.join('|');

	switch (`${choiceKind}|${targetKind}`) {
		case 'match|new_file':
			return {
				commandKind: 'match_with_new_file',
				leftInput: buildDraggedInput(draggedCard)
			};
		case 'match|stage':
			return buildMatchCommand(draggedCard, buildStageOutputTableId(targetId));
		case 'match|file':
			return buildMatchCommand(draggedCard, targetId);
		case 'combine|file':
			return buildCombineCommand(draggedCard, targetId);
		default:
			return null;
	}
}

export function listUnusedFiles(files: WorkflowFile[], stages: StageState[]): WorkflowFile[] {
	const usedTableIds = new Set(stages.flatMap(listStageTableIds));
	return files.filter((file) => !usedTableIds.has(file.tableId));
}
