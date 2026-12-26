<script lang="ts">
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import { isMotionReduced, popIn, staggerDelay } from '../motion';
	import { labelsForStage } from '../workflow/workflowLabels';
	import type { StageState, WorkflowFile } from '../workflow/workflowModel';
	import AddFilesTile from './AddFilesTile.svelte';
	import { listUnusedFiles, type DraggedCard } from './boardActions';
	import BoardEdges from './BoardEdges.svelte';
	import {
		buildMapColumns,
		buildMapEdges,
		nodeIdForFile,
		nodeIdForStage,
		type MapNodeId
	} from './boardLayout';
	import { listDropChoices, type BoardTarget, type DropChoice } from './dropChoices';
	import FileCard from './FileCard.svelte';
	import MatchCard from './MatchCard.svelte';
	import { createNodeMeasurer } from './nodeMeasuring.svelte';

	type BoardProps = {
		files: WorkflowFile[];
		stages: StageState[];
		activeStageId: string | null;
		runningStageIds: string[];
		draggedCard: DraggedCard | null;
		hoveredDropKey: string | null;
		replaceTargetTableId: string | null;
		onCardGrabbed: (pointerEvent: PointerEvent, draggedCard: DraggedCard) => boolean;
		onMenuRequested: (cardElement: HTMLElement, card: DraggedCard) => boolean;
		onStageOpened: (stageId: string, category: ResultCategory | null) => boolean;
		onAddFilesRequested: () => boolean;
	};

	let {
		files,
		stages,
		activeStageId,
		runningStageIds,
		draggedCard,
		hoveredDropKey,
		replaceTargetTableId,
		onCardGrabbed,
		onMenuRequested,
		onStageOpened,
		onAddFilesRequested
	}: BoardProps = $props();

	const nodeMeasurer = createNodeMeasurer();
	const { trackBoard, trackNode } = nodeMeasurer;

	let mapColumns = $derived(buildMapColumns(files, stages));
	let mapEdges = $derived(buildMapEdges(stages));
	let unusedTableIds = $derived(
		new Set(listUnusedFiles(files, stages).map((file) => file.tableId))
	);

	$effect(() => {
		void mapColumns;
		void mapEdges;
		return nodeMeasurer.measureUntilSettled();
	});

	function findFile(nodeId: MapNodeId): WorkflowFile | undefined {
		return files.find((file) => nodeIdForFile(file.tableId) === nodeId);
	}

	function findStage(nodeId: MapNodeId): StageState | undefined {
		return stages.find((stage) => nodeIdForStage(stage.stageId) === nodeId);
	}

	function choicesFor(target: BoardTarget): DropChoice[] {
		return draggedCard ? listDropChoices(draggedCard, target, stages) : [];
	}

	// Before the first match every file is unused, so there is nothing worth pointing out.
	function isLeftOut(file: WorkflowFile): boolean {
		return stages.length > 0 && unusedTableIds.has(file.tableId);
	}

	function isBeingDragged(file: WorkflowFile): boolean {
		return draggedCard?.cardKind === 'file' && draggedCard.tableId === file.tableId;
	}

	function columnWidthClass(columnPosition: number): string {
		return columnPosition === 0 ? 'w-48 sm:w-60' : 'w-64 sm:w-72';
	}
</script>

<div class="rounded-card bg-gray-800 pb-5 shadow-xl">
	<div class="overflow-x-auto" data-drag-scroll>
		<div
			use:trackBoard
			class="relative mx-auto flex w-max items-center justify-center gap-14 px-5 pt-5 pb-3 sm:gap-20"
		>
			{#each mapColumns as mapColumn, columnPosition (mapColumn.columnLevel)}
				<div class="relative z-10 flex flex-col gap-3 {columnWidthClass(columnPosition)}">
					{#each mapColumn.nodeIds as nodeId, nodePosition (nodeId)}
						{@const file = findFile(nodeId)}
						{@const stage = findStage(nodeId)}
						<div
							use:trackNode={nodeId}
							in:popIn={{ delay: staggerDelay(columnPosition * 2 + nodePosition) }}
							out:popIn={{ duration: isMotionReduced() ? 0 : 180 }}
						>
							{#if file}
								<FileCard
									{file}
									isUnused={isLeftOut(file)}
									isLifted={isBeingDragged(file)}
									isFileFromComputerOverCard={replaceTargetTableId === file.tableId}
									dropChoices={choicesFor({ targetKind: 'file', tableId: file.tableId })}
									{hoveredDropKey}
									{onCardGrabbed}
									{onMenuRequested}
								/>
							{:else if stage}
								<MatchCard
									{stage}
									labels={labelsForStage(stage, files, stages)}
									isActive={activeStageId === stage.stageId}
									isRunning={runningStageIds.includes(stage.stageId)}
									dropChoices={choicesFor({ targetKind: 'stage', stageId: stage.stageId })}
									{hoveredDropKey}
									{onCardGrabbed}
									{onStageOpened}
								/>
							{/if}
						</div>
					{/each}
				</div>
			{/each}

			<BoardEdges {mapEdges} nodeBoxesById={nodeMeasurer.nodeBoxesById} />
		</div>
	</div>

	<AddFilesTile
		dropChoices={choicesFor({ targetKind: 'new_file' })}
		{hoveredDropKey}
		{onAddFilesRequested}
	/>
</div>
