import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import { createUndoHistory, rememberSnapshot, stepBack, stepForward } from './undoHistory';
import type { WorkspaceState } from './workspaceState.svelte';

export type WorkspaceSnapshot = {
	files: WorkflowFile[];
	stages: StageState[];
	activeStageId: string | null;
	reviewedItemKeysByStageId: Record<string, string[]>;
};

export function createWorkspaceHistory(session: WorkspaceState) {
	// Snapshots are only ever replaced as a whole, so deep reactivity would be wasted work.
	let undoHistory = $state.raw(createUndoHistory<WorkspaceSnapshot>());

	function takeSnapshot(): WorkspaceSnapshot {
		return $state.snapshot({
			files: session.files,
			stages: session.stages,
			activeStageId: session.activeStageId,
			reviewedItemKeysByStageId: session.reviewedItemKeysByStageId
		}) as WorkspaceSnapshot;
	}

	function remember(snapshotBeforeChange: WorkspaceSnapshot = takeSnapshot()): boolean {
		undoHistory = rememberSnapshot(undoHistory, snapshotBeforeChange);
		return true;
	}

	/** Runs several remembered changes, but leaves only one entry to undo. */
	async function rememberAsOneChange(work: () => Promise<boolean>): Promise<boolean> {
		remember();
		const historyWithOneChange = undoHistory;

		const didSucceed = await work();
		undoHistory = historyWithOneChange;
		return didSucceed;
	}

	function travel(direction: 'back' | 'forward'): WorkspaceSnapshot | null {
		const step = direction === 'back' ? stepBack : stepForward;
		const travelResult = step(undoHistory, takeSnapshot());
		if (!travelResult) return null;

		undoHistory = travelResult.history;
		return travelResult.restoredSnapshot;
	}

	function forgetEverything(): boolean {
		undoHistory = createUndoHistory<WorkspaceSnapshot>();
		return true;
	}

	return {
		get canUndo(): boolean {
			return undoHistory.pastSnapshots.length > 0;
		},
		get canRedo(): boolean {
			return undoHistory.futureSnapshots.length > 0;
		},
		takeSnapshot,
		remember,
		rememberAsOneChange,
		travel,
		forgetEverything
	};
}

export type WorkspaceHistory = ReturnType<typeof createWorkspaceHistory>;
