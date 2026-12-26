<script lang="ts">
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { TableId } from '$lib/engine/workflowTypes';
	import Board from '../board/Board.svelte';
	import { wholeTableInput, type DraggedCard } from '../board/boardActions';
	import NextMoveBar from '../board/NextMoveBar.svelte';
	import type { CardDrag } from '../dnd/cardDrag.svelte';
	import MatchView from '../match/MatchView.svelte';
	import { downloadBytesAsFile } from '../reconcileSession';
	import type { SuggestedPartner } from '../workspace/partnerSuggestions';
	import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
	import type { CardActions } from './cardActions.svelte';

	type WorkspaceScreenProps = {
		workspace: WorkspaceSession;
		cardActions: CardActions;
		cardDrag: CardDrag<DraggedCard>;
		replaceTargetTableId: string | null;
		workTitle: string;
	};

	let { workspace, cardActions, cardDrag, replaceTargetTableId, workTitle }: WorkspaceScreenProps =
		$props();

	const EXCEL_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
	const CHARACTERS_NOT_ALLOWED_IN_FILE_NAMES = /[\\/:*?"<>|]/g;

	const { session } = workspace;
	let activeStage = $derived(workspace.findStage(session.activeStageId) ?? null);
	let isDraggingCard = $derived(cardDrag.dragPhase === 'dragging');

	function openStage(stageId: string, category: ResultCategory | null): boolean {
		workspace.openStage(stageId);
		if (category) void workspace.stageRunner.showCategory(stageId, category);
		return true;
	}

	function acceptSuggestedPartner(tableId: TableId, { partnerInput }: SuggestedPartner): boolean {
		void workspace.matchInputs($state.snapshot(partnerInput), wholeTableInput(tableId));
		return true;
	}

	function chooseMoreFiles(): boolean {
		return cardActions.chooseFiles();
	}

	async function downloadExcelReport(): Promise<boolean> {
		const fileName = `${workTitle.replace(CHARACTERS_NOT_ALLOWED_IN_FILE_NAMES, ' ')}.xlsx`;

		try {
			const workbookBytes = await workspace.exportAllMatches();
			return downloadBytesAsFile(workbookBytes, fileName, EXCEL_MIME_TYPE);
		} catch (error) {
			console.error('[WorkspaceScreen] Could not build the Excel report', error);
			session.friendlyErrorMessage =
				error instanceof Error ? error.message : 'Could not build the report.';
			return false;
		}
	}
</script>

<Board
	files={session.files}
	stages={session.stages}
	activeStageId={session.activeStageId}
	runningStageIds={session.runningStageIds}
	draggedCard={isDraggingCard ? cardDrag.draggedThing : null}
	hoveredDropKey={cardDrag.hoveredDropKey}
	{replaceTargetTableId}
	onCardGrabbed={cardDrag.startCardDrag}
	onMenuRequested={cardActions.showMenu}
	onStageOpened={openStage}
	onAddFilesRequested={chooseMoreFiles}
/>
<NextMoveBar
	files={session.files}
	stages={session.stages}
	{activeStage}
	suggestedPartnerByTableId={session.suggestedPartnerByTableId}
	isDragging={isDraggingCard}
	onPartnerAccepted={acceptSuggestedPartner}
	onAddFilesRequested={chooseMoreFiles}
/>

<div class="mt-4">
	{#if activeStage}
		{#key activeStage.stageId}
			<MatchView
				{workspace}
				stage={activeStage}
				onCardGrabbed={cardDrag.startCardDrag}
				onMenuRequested={cardActions.showMenu}
				onExcelReportRequested={downloadExcelReport}
			/>
		{/key}
	{:else}
		<p class="rounded-card bg-gray-800 p-8 text-center text-gray-300">
			Drag one file card onto another to match them.
		</p>
	{/if}
</div>
