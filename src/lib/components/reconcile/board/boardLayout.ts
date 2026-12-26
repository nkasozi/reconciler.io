import {
	isStageOutputTableId,
	listInputTableIds,
	type RowFilter,
	type StageInput,
	type TableId
} from '$lib/engine/workflowTypes';
import {
	findProducingStage,
	listStageTableIds,
	sortByStageNumber
} from '../workflow/stageDependencies';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';

export type MapNodeId = string;

export type MapEdge = {
	edgeId: string;
	fromNodeId: MapNodeId;
	toNodeId: MapNodeId;
	edgeLabel: string;
	sideLabel: 'compare' | 'against';
};

export type MapColumn = {
	columnLevel: number;
	nodeIds: MapNodeId[];
};

const ROW_FILTER_EDGE_LABELS: Record<RowFilter, string> = {
	all_rows: '',
	paired_rows: 'paired',
	matched_rows: 'matched',
	rows_needing_review: 'problems',
	only_left: 'leftovers',
	only_right: 'leftovers',
	all_unmatched: 'leftovers'
};

export function nodeIdForFile(tableId: TableId): MapNodeId {
	return `file:${tableId}`;
}

export function nodeIdForStage(stageId: string): MapNodeId {
	return `stage:${stageId}`;
}

function nodeIdForTable(tableId: TableId, stages: StageState[]): MapNodeId {
	if (!isStageOutputTableId(tableId)) return nodeIdForFile(tableId);

	const producingStage = findProducingStage(stages, tableId);
	return producingStage ? nodeIdForStage(producingStage.stageId) : `missing:${tableId}`;
}

/** Files sit at level 0. A match sits one level after the furthest thing it reads. */
function computeStageLevels(stages: StageState[]): Map<string, number> {
	const levelByStageId = new Map<string, number>();

	const findTableLevel = (tableId: TableId): number => {
		const producingStage = findProducingStage(stages, tableId);
		return producingStage ? (levelByStageId.get(producingStage.stageId) ?? 1) : 0;
	};

	for (const stage of sortByStageNumber(stages)) {
		const inputLevels = listStageTableIds(stage).map(findTableLevel);
		levelByStageId.set(stage.stageId, Math.max(0, ...inputLevels) + 1);
	}

	return levelByStageId;
}

export function buildMapColumns(files: WorkflowFile[], stages: StageState[]): MapColumn[] {
	const levelByStageId = computeStageLevels(stages);
	const highestLevel = Math.max(0, ...levelByStageId.values());
	const sortedStages = sortByStageNumber(stages);

	const fileColumn: MapColumn = {
		columnLevel: 0,
		nodeIds: files.map((file) => nodeIdForFile(file.tableId))
	};
	const stageColumns = Array.from({ length: highestLevel }, (_, levelOffset): MapColumn => {
		const columnLevel = levelOffset + 1;
		const stagesAtLevel = sortedStages.filter(
			(stage) => levelByStageId.get(stage.stageId) === columnLevel
		);

		return {
			columnLevel,
			nodeIds: stagesAtLevel.map((stage) => nodeIdForStage(stage.stageId))
		};
	});

	return [fileColumn, ...stageColumns];
}

function describeEdge(tableId: TableId, stageInput: StageInput): string {
	const rowsText = isStageOutputTableId(tableId)
		? ROW_FILTER_EDGE_LABELS[stageInput.rowFilter]
		: '';
	const addedUpText = stageInput.summarize ? 'added up' : '';

	return [rowsText, addedUpText].filter((labelPart) => labelPart !== '').join(', ');
}

export function buildMapEdges(stages: StageState[]): MapEdge[] {
	const buildInputEdges = (stage: StageState, sideLabel: MapEdge['sideLabel']): MapEdge[] => {
		const stageInput = sideLabel === 'compare' ? stage.leftInput : stage.rightInput;

		return listInputTableIds(stageInput).map((tableId, stackPosition) => ({
			edgeId: `${stage.stageId}-${sideLabel}-${stackPosition}`,
			fromNodeId: nodeIdForTable(tableId, stages),
			toNodeId: nodeIdForStage(stage.stageId),
			edgeLabel: describeEdge(tableId, stageInput),
			sideLabel
		}));
	};

	return stages.flatMap((stage) => [
		...buildInputEdges(stage, 'compare'),
		...buildInputEdges(stage, 'against')
	]);
}
