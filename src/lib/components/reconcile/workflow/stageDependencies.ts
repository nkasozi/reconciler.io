import {
	buildStageOutputTableId,
	listInputTableIds,
	type TableId,
	type WorkflowStage
} from '$lib/engine/workflowTypes';
import type { StageState } from './workflowModel';

type StageInputs = Pick<WorkflowStage, 'leftInput' | 'rightInput'>;

export function listStageTableIds(stage: StageInputs): TableId[] {
	return [...listInputTableIds(stage.leftInput), ...listInputTableIds(stage.rightInput)];
}

export function sortByStageNumber<Stage extends { stageNumber: number }>(stages: Stage[]): Stage[] {
	return [...stages].sort((first, second) => first.stageNumber - second.stageNumber);
}

export function findProducingStage(stages: StageState[], tableId: TableId): StageState | undefined {
	return stages.find((stage) => buildStageOutputTableId(stage.stageId) === tableId);
}

/** Direct and indirect dependents, in the order they have to be re-run. */
export function findStagesDependingOn(stages: StageState[], stageId: string): StageState[] {
	const dependentStages: StageState[] = [];
	const producedTableIds = new Set([buildStageOutputTableId(stageId)]);

	for (const stage of sortByStageNumber(stages)) {
		const usesProducedTable = listStageTableIds(stage).some((tableId) =>
			producedTableIds.has(tableId)
		);
		if (!usesProducedTable || stage.stageId === stageId) continue;

		dependentStages.push(stage);
		producedTableIds.add(buildStageOutputTableId(stage.stageId));
	}

	return dependentStages;
}
