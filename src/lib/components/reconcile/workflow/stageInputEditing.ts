import type { StageInput, SummarizeSpec, TableId } from '$lib/engine/workflowTypes';

function buildEmptySummarizeSpec(): SummarizeSpec {
	return {
		groupByColumnIndexes: [],
		sumColumnIndexes: []
	};
}

function withoutColumn(columnIndexes: number[], columnIndex: number): number[] {
	return columnIndexes.filter((existingIndex) => existingIndex !== columnIndex);
}

function toggleColumn(columnIndexes: number[], columnIndex: number): number[] {
	if (columnIndexes.includes(columnIndex)) return withoutColumn(columnIndexes, columnIndex);
	return [...columnIndexes, columnIndex].sort((first, second) => first - second);
}

/** Starts afresh, because filters and column choices belong to the previous source. */
export function chooseSource(stageInput: StageInput, chosenTableId: TableId): StageInput {
	const stackedTableIds = stageInput.stackedTableIds ?? [];

	return {
		tableId: chosenTableId,
		rowFilter: 'all_rows',
		summarize: null,
		stackedTableIds: stackedTableIds.filter((stackedTableId) => stackedTableId !== chosenTableId)
	};
}

export function stackSource(stageInput: StageInput, tableIdToStack: TableId): StageInput {
	return {
		...stageInput,
		stackedTableIds: [...(stageInput.stackedTableIds ?? []), tableIdToStack],
		summarize: null
	};
}

export function unstackSource(stageInput: StageInput, tableIdToRemove: TableId): StageInput {
	const stackedTableIds = stageInput.stackedTableIds ?? [];

	return {
		...stageInput,
		stackedTableIds: stackedTableIds.filter((stackedTableId) => stackedTableId !== tableIdToRemove),
		summarize: null
	};
}

export function setAddingUp(stageInput: StageInput, isAddingUp: boolean): StageInput {
	return {
		...stageInput,
		summarize: isAddingUp ? buildEmptySummarizeSpec() : null
	};
}

/** A column is either grouped by or added up, never both. */
export function toggleGroupColumn(stageInput: StageInput, columnIndex: number): StageInput {
	const currentSpec = stageInput.summarize ?? buildEmptySummarizeSpec();

	return {
		...stageInput,
		summarize: {
			groupByColumnIndexes: toggleColumn(currentSpec.groupByColumnIndexes, columnIndex),
			sumColumnIndexes: withoutColumn(currentSpec.sumColumnIndexes, columnIndex)
		}
	};
}

export function toggleSumColumn(stageInput: StageInput, columnIndex: number): StageInput {
	const currentSpec = stageInput.summarize ?? buildEmptySummarizeSpec();

	return {
		...stageInput,
		summarize: {
			groupByColumnIndexes: withoutColumn(currentSpec.groupByColumnIndexes, columnIndex),
			sumColumnIndexes: toggleColumn(currentSpec.sumColumnIndexes, columnIndex)
		}
	};
}
