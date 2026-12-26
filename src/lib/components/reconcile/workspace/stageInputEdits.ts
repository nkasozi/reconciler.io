import { listInputTableIds, type StageInput, type TableId } from '$lib/engine/workflowTypes';
import { wholeTableInput } from '../board/boardActions';

export type StageInputs = {
	leftInput: StageInput;
	rightInput: StageInput;
};

export function isTableUsedBy(stageInputs: StageInputs, tableId: TableId): boolean {
	const { leftInput, rightInput } = stageInputs;
	return [...listInputTableIds(leftInput), ...listInputTableIds(rightInput)].includes(tableId);
}

export function combineTablesIntoInput([firstTableId, ...stackedTableIds]: TableId[]): StageInput {
	return {
		...wholeTableInput(firstTableId),
		stackedTableIds
	};
}

export function addTableToInput(stageInput: StageInput, addedTableId: TableId): StageInput {
	return {
		...stageInput,
		stackedTableIds: [...(stageInput.stackedTableIds ?? []), addedTableId],
		// Adding up refers to columns by position, and combining can move them.
		summarize: null
	};
}

export function replaceTableInInput(
	stageInput: StageInput,
	oldTableId: TableId,
	newTableId: TableId
): StageInput {
	const swapTableId = (tableId: TableId): TableId =>
		tableId === oldTableId ? newTableId : tableId;

	return {
		...stageInput,
		tableId: swapTableId(stageInput.tableId),
		stackedTableIds: stageInput.stackedTableIds?.map(swapTableId)
	};
}

/** Returns null when the removed table was the only one, so nothing is left to match. */
export function removeTableFromInput(
	stageInput: StageInput,
	removedTableId: TableId
): StageInput | null {
	const [firstTableId, ...stackedTableIds] = listInputTableIds(stageInput).filter(
		(tableId) => tableId !== removedTableId
	);
	if (!firstTableId) return null;

	return {
		...stageInput,
		tableId: firstTableId,
		stackedTableIds
	};
}
