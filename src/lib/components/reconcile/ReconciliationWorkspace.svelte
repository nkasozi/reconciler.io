<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { findSampleRecipe, type SampleRecipe } from '$lib/engine/sampleRecipes';
	import type { MatchingEngineGateway } from '$lib/ports/matchingEngine';
	import type { ReconciliationRepository } from '$lib/ports/reconciliationRepository';
	import { SUPPORTED_FILE_EXTENSIONS, type DocumentPreparer } from '$lib/ports/tableFileReader';
	import { createCardActions } from './app/cardActions.svelte';
	import ErrorBanner from './app/ErrorBanner.svelte';
	import FileDropOverlay from './app/FileDropOverlay.svelte';
	import OpenCardMenu from './app/OpenCardMenu.svelte';
	import OpeningPlaceholder from './app/OpeningPlaceholder.svelte';
	import { createSavedWorkActions } from './app/savedWorkActions.svelte';
	import { readUndoShortcut } from './app/undoShortcut';
	import WorkspaceScreen from './app/WorkspaceScreen.svelte';
	import type { DraggedCard } from './board/boardActions';
	import { createCardDrag } from './dnd/cardDrag.svelte';
	import DragGhost from './dnd/DragGhost.svelte';
	import { createFileDrop } from './dnd/fileDrop.svelte';
	import ReconciliationSidebar from './history/ReconciliationSidebar.svelte';
	import { createReconciliationLibrary } from './history/reconciliationLibrary.svelte';
	import { buildReconciliationTitle } from './history/savedReconciliation';
	import {
		describeLocationForBackButton,
		readExampleId,
		START_LOCATION
	} from './navigation/appLocation';
	import { createHistorySync } from './navigation/historySync.svelte';
	import { readSessionLocation } from './navigation/workspaceLocations';
	import NoticeToast from './shell/NoticeToast.svelte';
	import TipsPanel from './shell/TipsPanel.svelte';
	import WorkspaceToolbar from './shell/WorkspaceToolbar.svelte';
	import StartScreen from './start/StartScreen.svelte';
	import { createWorkspaceSession } from './workspace/workspaceSession.svelte';

	type ReconciliationWorkspaceProps = {
		getMatchingEngine: () => MatchingEngineGateway | null;
		documentPreparer: DocumentPreparer;
		repository: ReconciliationRepository;
	};

	let { getMatchingEngine, documentPreparer, repository }: ReconciliationWorkspaceProps = $props();

	const workspace = createWorkspaceSession({ getMatchingEngine, documentPreparer });
	const library = createReconciliationLibrary({ workspace, repository, getMatchingEngine });
	const savedWork = createSavedWorkActions({ workspace, library });
	const cardActions = createCardActions({ workspace, openFileChooser });
	const cardDrag = createCardDrag<DraggedCard>(cardActions.dropCard);
	const fileDrop = createFileDrop(cardActions.takeDroppedFiles);
	const historySync = createHistorySync({
		readSessionLocation: () => readSessionLocation(session),
		applyLocation: savedWork.goToLocation,
		isBusyWorking: () => session.phase === 'opening'
	});
	const { session } = workspace;

	let fileInputElement: HTMLInputElement | undefined = $state();
	let isShowingTips = $state(false);

	let currentRecord = $derived(
		library.savedReconciliations.find(
			({ reconciliationId }) => reconciliationId === session.reconciliationId
		)
	);
	let otherRecords = $derived(
		library.savedReconciliations.filter((record) => record !== currentRecord)
	);
	let workTitle = $derived(currentRecord?.title ?? buildReconciliationTitle(session.files));
	let onlyFile = $derived(session.files.length === 1 ? session.files[0] : null);
	let hasOpenWork = $derived(session.files.length > 1 && session.busyMessage === '');
	let backLabel = $derived(
		describeLocationForBackButton(historySync.previousLocation ?? START_LOCATION)
	);

	library.watchAndAutosave();
	onMount(() => fileDrop.watchWindow());
	onMount(openLinkedExample);

	function openFileChooser(): boolean {
		fileInputElement?.click();
		return fileInputElement !== undefined;
	}

	function chooseFirstFiles(): boolean {
		return cardActions.chooseFiles();
	}

	/** The home page links straight to an example with /reconcile?example=bank. */
	function openLinkedExample(): void {
		const linkedRecipe = findSampleRecipe(readExampleId(page.url) ?? '');
		if (linkedRecipe) tryRecipe(linkedRecipe);
	}

	function tryRecipe(recipe: SampleRecipe): boolean {
		workspace.clearWorkspace();
		void workspace.addFiles(recipe.buildFiles());
		return true;
	}

	function continueOpenWork(): boolean {
		session.phase = 'workspace';
		return true;
	}

	function goBack(): boolean {
		if (!historySync.previousLocation) {
			session.phase = 'start';
			return true;
		}
		history.back();
		return true;
	}

	function undo(): boolean {
		cardActions.closeMenu();
		void workspace.undo();
		return true;
	}

	function redo(): boolean {
		cardActions.closeMenu();
		void workspace.redo();
		return true;
	}

	function handleShortcut(keyboardEvent: KeyboardEvent): boolean {
		const undoShortcut = session.phase === 'workspace' ? readUndoShortcut(keyboardEvent) : null;
		if (!undoShortcut) return false;

		keyboardEvent.preventDefault();
		return undoShortcut === 'redo' ? redo() : undo();
	}

	function setTipsShown(isShown: boolean): boolean {
		isShowingTips = isShown;
		return true;
	}

	function dismissError(): boolean {
		session.friendlyErrorMessage = '';
		return true;
	}

	function expireNotice(noticeId: number): boolean {
		const isStillShown = session.notice?.noticeId === noticeId;
		if (isStillShown) session.notice = null;
		return isStillShown;
	}
</script>

<svelte:window onkeydown={handleShortcut} />
<input
	bind:this={fileInputElement}
	type="file"
	multiple
	class="hidden"
	accept={SUPPORTED_FILE_EXTENSIONS.join(',')}
	onchange={cardActions.takeChosenFiles}
/>

<main class="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6">
	{#if session.friendlyErrorMessage}
		<ErrorBanner errorMessage={session.friendlyErrorMessage} onDismissed={dismissError} />
	{/if}

	{#if session.phase === 'start'}
		<StartScreen
			firstFile={onlyFile}
			busyMessage={session.busyMessage}
			isCarryingFiles={fileDrop.isCarryingFiles}
			openWorkTitle={hasOpenWork ? workTitle : null}
			savedReconciliations={otherRecords}
			onChooseFilesRequested={chooseFirstFiles}
			onFirstFileRemoved={savedWork.startNew}
			onRecipeChosen={tryRecipe}
			onContinueRequested={continueOpenWork}
			onSavedOpened={savedWork.openSaved}
			onSavedRenamed={savedWork.renameSaved}
			onSavedDeleted={savedWork.deleteSaved}
		/>
	{:else if session.phase === 'opening'}
		<OpeningPlaceholder />
	{:else}
		<WorkspaceToolbar
			{backLabel}
			{workTitle}
			savedCount={library.savedReconciliations.length}
			canUndo={workspace.canUndo}
			canRedo={workspace.canRedo}
			onBackRequested={goBack}
			onRenamed={savedWork.renameCurrent}
			onUndoRequested={undo}
			onRedoRequested={redo}
			onSavedRequested={savedWork.openDrawer}
			onTipsRequested={() => setTipsShown(true)}
		/>
		<WorkspaceScreen
			{workspace}
			{cardActions}
			{cardDrag}
			{workTitle}
			replaceTargetTableId={fileDrop.replaceTargetTableId}
		/>
	{/if}
</main>

{#if fileDrop.isCarryingFiles && session.phase === 'workspace'}
	<FileDropOverlay isOverFileCard={fileDrop.replaceTargetTableId !== null} />
{/if}
{#if cardDrag.draggedThing}
	<DragGhost
		draggedCard={cardDrag.draggedThing}
		dragPhase={cardDrag.dragPhase}
		ghostPoint={cardDrag.ghostPoint}
		tiltInDegrees={cardDrag.tiltInDegrees}
		isOverDropZone={cardDrag.hoveredDropKey !== null}
	/>
{/if}
{#if cardActions.openMenu}
	<OpenCardMenu
		openMenu={cardActions.openMenu}
		{cardActions}
		files={session.files}
		stages={session.stages}
	/>
{/if}
{#if isShowingTips}
	<TipsPanel onClosed={() => setTipsShown(false)} />
{/if}
<ReconciliationSidebar
	savedReconciliations={library.savedReconciliations}
	activeReconciliationId={session.reconciliationId}
	isOpen={savedWork.isDrawerOpen}
	onOpenRequested={savedWork.openSaved}
	onNewRequested={savedWork.startNew}
	onRenamed={savedWork.renameSaved}
	onDeleted={savedWork.deleteSaved}
	onCloseRequested={savedWork.closeDrawer}
/>
{#if session.phase !== 'start'}
	<NoticeToast
		notice={session.notice}
		busyMessage={session.busyMessage}
		onUndoRequested={undo}
		onExpired={expireNotice}
	/>
{/if}
