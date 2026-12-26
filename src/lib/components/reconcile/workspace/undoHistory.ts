export type UndoHistory<Snapshot> = { pastSnapshots: Snapshot[]; futureSnapshots: Snapshot[] };

const MAXIMUM_REMEMBERED_CHANGES = 40;

export function createUndoHistory<Snapshot>(): UndoHistory<Snapshot> {
	return { pastSnapshots: [], futureSnapshots: [] };
}

export function rememberSnapshot<Snapshot>(
	history: UndoHistory<Snapshot>,
	snapshotBeforeChange: Snapshot
): UndoHistory<Snapshot> {
	return {
		pastSnapshots: [...history.pastSnapshots, snapshotBeforeChange].slice(
			-MAXIMUM_REMEMBERED_CHANGES
		),
		futureSnapshots: []
	};
}

export function stepBack<Snapshot>(
	history: UndoHistory<Snapshot>,
	currentSnapshot: Snapshot
): { history: UndoHistory<Snapshot>; restoredSnapshot: Snapshot } | null {
	const restoredSnapshot = history.pastSnapshots.at(-1);
	if (restoredSnapshot === undefined) return null;
	return {
		history: {
			pastSnapshots: history.pastSnapshots.slice(0, -1),
			futureSnapshots: [currentSnapshot, ...history.futureSnapshots]
		},
		restoredSnapshot
	};
}

export function stepForward<Snapshot>(
	history: UndoHistory<Snapshot>,
	currentSnapshot: Snapshot
): { history: UndoHistory<Snapshot>; restoredSnapshot: Snapshot } | null {
	const [restoredSnapshot, ...laterSnapshots] = history.futureSnapshots;
	if (restoredSnapshot === undefined) return null;
	return {
		history: {
			pastSnapshots: [...history.pastSnapshots, currentSnapshot],
			futureSnapshots: laterSnapshots
		},
		restoredSnapshot
	};
}
