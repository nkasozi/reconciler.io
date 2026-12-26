<script lang="ts">
	import type { MatchInsight } from '$lib/engine/insights/insightTypes';
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { OutputColumn, TableLabels } from '$lib/engine/workflowTypes';
	import type { StageRunSummary } from '$lib/ports/matchingEngine';
	import type { DraggedCard } from '../board/boardActions';
	import { buildPileCard } from '../board/boardCards';
	import { CATEGORY_TITLES } from '../reconcileSession';
	import OutputColumnsPicker from '../workflow/OutputColumnsPicker.svelte';
	import type { StageState } from '../workflow/workflowModel';
	import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
	import InsightCards from './InsightCards.svelte';
	import PileTabs from './PileTabs.svelte';
	import ResultsBody from './ResultsBody.svelte';
	import type { ResultsLayout } from './resultsLayout';
	import ResultsToolbar from './ResultsToolbar.svelte';

	type MatchResultsProps = {
		workspace: WorkspaceSession;
		stage: StageState;
		runSummary: StageRunSummary;
		labels: TableLabels;
		resultsLayout: ResultsLayout;
		onLayoutChosen: (resultsLayout: ResultsLayout) => boolean;
		onCardGrabbed: (pointerEvent: PointerEvent, draggedCard: DraggedCard) => boolean;
		onMenuRequested: (cardElement: HTMLElement, card: DraggedCard) => boolean;
		onExcelReportRequested: () => Promise<boolean>;
	};

	let {
		workspace,
		stage,
		runSummary,
		labels,
		resultsLayout,
		onLayoutChosen,
		onCardGrabbed,
		onMenuRequested,
		onExcelReportRequested
	}: MatchResultsProps = $props();

	const session = workspace.session;

	let matchedInEveryStep = $derived(runSummary.matchedInEveryStep);
	let hasRowsMatchedThroughout = $derived(
		matchedInEveryStep.stepCount > 1 && matchedInEveryStep.matchedEverywhereCount > 0
	);

	function buildPile(category: ResultCategory): DraggedCard {
		const pileTitle = CATEGORY_TITLES[category](labels.leftLabel, labels.rightLabel);
		return buildPileCard(stage, category, pileTitle);
	}

	function grabPile(pointerEvent: PointerEvent, category: ResultCategory): boolean {
		return onCardGrabbed(pointerEvent, buildPile(category));
	}

	function openNextMatchMenu(buttonElement: HTMLElement): boolean {
		return onMenuRequested(buttonElement, buildPile(session.activeCategory));
	}

	function showCategory(category: ResultCategory): boolean {
		void workspace.stageRunner.showCategory(stage.stageId, category);
		return true;
	}

	function showRowsNeedingReview(): boolean {
		return showCategory('needs_review');
	}

	function acceptInsight(insight: MatchInsight): boolean {
		return workspace.acceptInsight(stage.stageId, insight);
	}

	function changeOutputColumns(outputColumns: OutputColumn[]): boolean {
		void workspace.changeOutputColumns(stage.stageId, outputColumns);
		return true;
	}
</script>

{#if hasRowsMatchedThroughout}
	<p class="rounded-card bg-green-500 px-4 py-2.5 text-center text-sm font-semibold text-gray-900">
		<strong>{matchedInEveryStep.matchedEverywhereCount.toLocaleString()}</strong> of
		{runSummary.outputOverview.rowCount.toLocaleString()}
		rows agree all the way through, in every match so far.
	</p>
{/if}

<InsightCards
	insights={runSummary.insights}
	onInsightAccepted={acceptInsight}
	onReviewRequested={showRowsNeedingReview}
/>

<PileTabs
	summary={runSummary.summary}
	categoryCounts={runSummary.categoryCounts}
	{labels}
	activeCategory={session.activeCategory}
	onCategoryChosen={showCategory}
	onPileGrabbed={grabPile}
/>

<ResultsToolbar
	{resultsLayout}
	activePileRowCount={runSummary.categoryCounts[session.activeCategory]}
	{onLayoutChosen}
	onNextMatchRequested={openNextMatchMenu}
	{onExcelReportRequested}
/>

<ResultsBody {workspace} stageId={stage.stageId} {labels} {resultsLayout} />

{#if stage.leftOverview && stage.rightOverview}
	<OutputColumnsPicker
		stageNumber={stage.stageNumber}
		leftOverview={stage.leftOverview}
		rightOverview={stage.rightOverview}
		{labels}
		chosenOutputColumns={stage.outputColumns}
		onOutputColumnsChanged={changeOutputColumns}
	/>
{/if}
