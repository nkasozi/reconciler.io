<script lang="ts">
	import type { StageRunSummary } from '$lib/ports/matchingEngine';
	import type { DraggedCard } from '../board/boardActions';
	import ConfettiBurst from '../ConfettiBurst.svelte';
	import { riseIn } from '../motion';
	import { countAllResults } from '../resultTotals';
	import { labelsForStage } from '../workflow/workflowLabels';
	import type { StageState } from '../workflow/workflowModel';
	import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
	import LinksPanel from './LinksPanel.svelte';
	import MatchHeader from './MatchHeader.svelte';
	import MatchResults from './MatchResults.svelte';
	import type { ResultsLayout } from './resultsLayout';

	type MatchViewProps = {
		workspace: WorkspaceSession;
		stage: StageState;
		onCardGrabbed: (pointerEvent: PointerEvent, draggedCard: DraggedCard) => boolean;
		onMenuRequested: (cardElement: HTMLElement, card: DraggedCard) => boolean;
		onExcelReportRequested: () => Promise<boolean>;
	};

	const NO_CELEBRATION_KEY = 0;

	let { workspace, stage, onCardGrabbed, onMenuRequested, onExcelReportRequested }: MatchViewProps =
		$props();

	const session = workspace.session;

	let resultsLayout = $state<ResultsLayout>('cards');

	let labels = $derived(labelsForStage(stage, session.files, session.stages));
	let runSummary = $derived(stage.runSummary);
	let isRunning = $derived(session.runningStageIds.includes(stage.stageId));
	let isShowingLinks = $derived(session.detailTab === 'links');
	// Every new run of a clean match gets a new key, which sets the confetti off again.
	let celebrationKey = $derived(
		isEverythingMatched(runSummary) ? session.resultsVersion + 1 : NO_CELEBRATION_KEY
	);

	function isEverythingMatched(summary: StageRunSummary | null): boolean {
		if (!summary) return false;

		const totalCount = countAllResults(summary.categoryCounts);
		return totalCount > 0 && summary.categoryCounts.matched === totalCount;
	}

	function toggleLinks(): boolean {
		const canShowResults = isShowingLinks && runSummary !== null;
		session.detailTab = canShowResults ? 'results' : 'links';
		return true;
	}

	function chooseLayout(chosenLayout: ResultsLayout): boolean {
		resultsLayout = chosenLayout;
		return true;
	}

	function removeMatch(): boolean {
		void workspace.deleteStage(stage.stageId);
		return true;
	}
</script>

<article class="relative space-y-4" in:riseIn={{ duration: 380 }}>
	<ConfettiBurst burstKey={celebrationKey} />
	<MatchHeader {stage} {labels} {isRunning} {isShowingLinks} onLinksToggled={toggleLinks} />

	{#if isShowingLinks || !runSummary}
		<LinksPanel {workspace} {stage} {labels} />
	{/if}

	{#if runSummary}
		<MatchResults
			{workspace}
			{stage}
			{runSummary}
			{labels}
			{resultsLayout}
			onLayoutChosen={chooseLayout}
			{onCardGrabbed}
			{onMenuRequested}
			{onExcelReportRequested}
		/>
	{/if}

	<p class="pt-2 text-center">
		<button
			type="button"
			class="rounded-control px-3 py-2 text-sm font-semibold text-gray-400 transition-all hover:bg-red-400 hover:text-gray-900 active:scale-95"
			onclick={removeMatch}
		>
			Remove this match
		</button>
	</p>
</article>
