import { listInputTableIds, type TableId } from '$lib/engine/workflowTypes';
import type { StageState } from '../workflow/workflowModel';
import { findInputsThatCanAbsorb, type DraggedCard, type DraggedPile } from './boardActions';

export type BoardTarget =
	| { targetKind: 'file'; tableId: TableId }
	| { targetKind: 'stage'; stageId: string }
	| { targetKind: 'new_file' };

export type DropChoice = {
	dropKey: string;
	choiceKind: 'match' | 'combine';
	choiceLabel: string;
};

/** Matching leftovers with the file they were left over from is never useful. */
function isPileTakenFromFile(
	draggedPile: DraggedPile,
	tableId: TableId,
	stages: StageState[]
): boolean {
	const sourceStage = stages.find((stage) => stage.stageId === draggedPile.stageId);
	if (!sourceStage) return false;

	switch (draggedPile.rowFilter) {
		case 'only_left':
			return listInputTableIds(sourceStage.leftInput).includes(tableId);
		case 'only_right':
			return listInputTableIds(sourceStage.rightInput).includes(tableId);
		default:
			return false;
	}
}

function listNewFileChoices(draggedCard: DraggedCard): DropChoice[] {
	if (draggedCard.cardKind === 'file') return [];

	return [
		{
			dropKey: 'match|new_file|',
			choiceKind: 'match',
			choiceLabel: 'Match with a new file'
		}
	];
}

function listStageChoices(draggedCard: DraggedCard, stageId: string): DropChoice[] {
	const isFromSameStage = draggedCard.cardKind === 'pile' && draggedCard.stageId === stageId;
	if (isFromSameStage) return [];

	return [
		{
			dropKey: `match|stage|${stageId}`,
			choiceKind: 'match',
			choiceLabel: 'Match with this result'
		}
	];
}

function listFileChoices(
	draggedCard: DraggedCard,
	tableId: TableId,
	stages: StageState[]
): DropChoice[] {
	const matchChoice: DropChoice = {
		dropKey: `match|file|${tableId}`,
		choiceKind: 'match',
		choiceLabel: 'Match'
	};

	if (draggedCard.cardKind === 'pile') {
		return isPileTakenFromFile(draggedCard, tableId, stages) ? [] : [matchChoice];
	}
	if (draggedCard.tableId === tableId) return [];

	const canCombine = findInputsThatCanAbsorb(stages, draggedCard.tableId, tableId).length > 0;
	if (!canCombine) return [matchChoice];

	return [
		matchChoice,
		{
			dropKey: `combine|file|${tableId}`,
			choiceKind: 'combine',
			choiceLabel: 'Combine'
		}
	];
}

export function listDropChoices(
	draggedCard: DraggedCard,
	target: BoardTarget,
	stages: StageState[]
): DropChoice[] {
	switch (target.targetKind) {
		case 'new_file':
			return listNewFileChoices(draggedCard);
		case 'stage':
			return listStageChoices(draggedCard, target.stageId);
		case 'file':
			return listFileChoices(draggedCard, target.tableId, stages);
	}
}
