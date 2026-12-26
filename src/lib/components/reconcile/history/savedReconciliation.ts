import type {
	SavedFile,
	SavedHeadline,
	SavedReconciliation,
	SavedStage
} from '$lib/ports/reconciliationRepository';
import { sortByStageNumber } from '../workflow/stageDependencies';
import { shortFileName } from '../workflow/workflowLabels';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';

export type WorkflowSnapshot = {
	files: WorkflowFile[];
	stages: StageState[];
	reviewedItemKeysByStageId: Record<string, string[]>;
};

const MAXIMUM_TITLE_PARTS = 2;

export function createReconciliationId(): string {
	const timePart = Date.now().toString(36);
	const randomPart = Math.random().toString(36).slice(2, 6);
	return `r${timePart}${randomPart}`;
}

export function buildReconciliationTitle(files: WorkflowFile[]): string {
	const fileNames = files.map((file) => shortFileName(file.overview));
	const shownNames = fileNames.slice(0, MAXIMUM_TITLE_PARTS).join(' ↔ ');

	const extraFileCount = fileNames.length - MAXIMUM_TITLE_PARTS;
	if (extraFileCount > 0) return `${shownNames} + ${extraFileCount} more`;
	return shownNames || 'Untitled reconciliation';
}

function summarizeHeadline(stages: StageState[]): SavedHeadline | null {
	const runSummaries = sortByStageNumber(stages).flatMap((stage) => stage.runSummary ?? []);
	const latestSummary = runSummaries.at(-1);
	if (!latestSummary) return null;

	const {
		matched,
		needs_review: needsReview,
		only_left: onlyLeft,
		only_right: onlyRight
	} = latestSummary.categoryCounts;
	return {
		matchedCount: matched,
		attentionCount: needsReview + onlyLeft + onlyRight,
		ranStepCount: runSummaries.length
	};
}

function toSavedFile(file: WorkflowFile, reconciliationId: string): SavedFile {
	return {
		tableId: file.tableId,
		fileLetter: file.fileLetter,
		fileName: file.overview.fileName,
		displayName: shortFileName(file.overview),
		rowCount: file.overview.rowCount,
		fileContentKey: `${reconciliationId}/${file.tableId}`
	};
}

function toSavedStage(stage: StageState): SavedStage {
	return {
		stageId: stage.stageId,
		stageNumber: stage.stageNumber,
		leftInput: stage.leftInput,
		rightInput: stage.rightInput,
		plan: stage.plan,
		outputColumns: stage.outputColumns,
		hadRun: stage.runSummary !== null,
		suggestedRuleIds: stage.suggestedRuleIds,
		confidenceLevel: stage.confidenceLevel
	};
}

export function buildSavedReconciliation(
	previousRecord: SavedReconciliation | null,
	reconciliationId: string,
	snapshot: WorkflowSnapshot,
	currentTime: number
): SavedReconciliation {
	const chosenTitle = previousRecord?.isTitleChosenByPerson ? previousRecord.title : null;

	return {
		reconciliationId,
		title: chosenTitle ?? buildReconciliationTitle(snapshot.files),
		isTitleChosenByPerson: chosenTitle !== null,
		createdAt: previousRecord?.createdAt ?? currentTime,
		updatedAt: currentTime,
		files: snapshot.files.map((file) => toSavedFile(file, reconciliationId)),
		stages: snapshot.stages.map(toSavedStage),
		reviewedItemKeysByStageId: snapshot.reviewedItemKeysByStageId,
		headline: summarizeHeadline(snapshot.stages)
	};
}

/** Results are not saved. They come back by running the match again. */
export function restoreStageState(savedStage: SavedStage): StageState {
	const { hadRun: _hadRun, ...stageFields } = savedStage;

	return {
		...stageFields,
		leftOverview: null,
		rightOverview: null,
		runSummary: null
	};
}
