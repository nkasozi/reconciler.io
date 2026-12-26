import type { ResultCategory } from '$lib/engine/results/resultCategories';
import type { ResultPage } from '$lib/engine/resultViews';
import type { TableId } from '$lib/engine/workflowTypes';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import type { SuggestedPartner } from './partnerSuggestions';

export type WorkspacePhase = 'start' | 'opening' | 'workspace';
export type DetailTab = 'results' | 'links';
export type WorkspaceNotice = {
	noticeId: number;
	noticeText: string;
	canUndo: boolean;
};

export type WorkspaceState = {
	phase: WorkspacePhase;
	busyMessage: string;
	friendlyErrorMessage: string;
	notice: WorkspaceNotice | null;

	files: WorkflowFile[];
	stages: StageState[];
	runningStageIds: string[];
	suggestedPartnerByTableId: Record<TableId, SuggestedPartner>;

	activeStageId: string | null;
	detailTab: DetailTab;
	activeCategory: ResultCategory;
	activeSearchText: string;
	resultPage: ResultPage | null;
	isLoadingPage: boolean;
	/** Goes up on every re-run, so views that fetch their own rows know to fetch again. */
	resultsVersion: number;

	reconciliationId: string | null;
	reviewedItemKeysByStageId: Record<string, string[]>;
};

export function createWorkspaceState(): WorkspaceState {
	const session = $state<WorkspaceState>({
		phase: 'start',
		busyMessage: '',
		friendlyErrorMessage: '',
		notice: null,

		files: [],
		stages: [],
		runningStageIds: [],
		suggestedPartnerByTableId: {},

		activeStageId: null,
		detailTab: 'results',
		activeCategory: 'needs_review',
		activeSearchText: '',
		resultPage: null,
		isLoadingPage: false,
		resultsVersion: 0,

		reconciliationId: null,
		reviewedItemKeysByStageId: {}
	});
	return session;
}

export function findStageById(
	session: WorkspaceState,
	stageId: string | null
): StageState | undefined {
	return session.stages.find((stage) => stage.stageId === stageId);
}

export function updateStageById(
	session: WorkspaceState,
	stageId: string,
	stageChanges: Partial<StageState>
): boolean {
	const doesStageExist = session.stages.some((stage) => stage.stageId === stageId);
	session.stages = session.stages.map((stage) =>
		stage.stageId === stageId ? { ...stage, ...stageChanges } : stage
	);
	return doesStageExist;
}
