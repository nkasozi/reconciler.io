import {
	buildStageOutputTableId,
	type RowFilter,
	type StageInput
} from '$lib/engine/workflowTypes';
import { wholeTableInput } from '../board/boardActions';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';

export type SuggestedPartner = {
	partnerInput: StageInput;
	overlapPercent: number;
};

const MINIMUM_OVERLAP_WORTH_SUGGESTING_IN_PERCENT = 20;

function listInputsFromResult(stage: StageState): StageInput[] {
	if (!stage.runSummary) return [];

	const { only_left: onlyLeftCount, only_right: onlyRightCount } = stage.runSummary.categoryCounts;
	const rowFilters: RowFilter[] = ['all_rows'];
	if (onlyLeftCount > 0) rowFilters.push('only_left');
	if (onlyRightCount > 0) rowFilters.push('only_right');

	return rowFilters.map((rowFilter) => ({
		...wholeTableInput(buildStageOutputTableId(stage.stageId)),
		rowFilter
	}));
}

export function listPossiblePartners(
	newFile: WorkflowFile,
	files: WorkflowFile[],
	stages: StageState[]
): StageInput[] {
	const otherFiles = files.filter((file) => file.tableId !== newFile.tableId);

	return [
		...otherFiles.map((file) => wholeTableInput(file.tableId)),
		...stages.flatMap(listInputsFromResult)
	];
}

/** Later candidates win a tie: leftovers come last, and they are the more useful match. */
export function chooseBetterPartner(
	bestSoFar: SuggestedPartner | null,
	candidate: SuggestedPartner
): SuggestedPartner | null {
	const isWorthSuggesting = candidate.overlapPercent >= MINIMUM_OVERLAP_WORTH_SUGGESTING_IN_PERCENT;
	const isAtLeastAsGood = candidate.overlapPercent >= (bestSoFar?.overlapPercent ?? 0);

	return isWorthSuggesting && isAtLeastAsGood ? candidate : bestSoFar;
}
