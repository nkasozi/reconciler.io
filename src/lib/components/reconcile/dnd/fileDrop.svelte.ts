/** Accepts files dropped anywhere on the page, and notices when they land on a file to replace. */
export function createFileDrop(
	onFilesDropped: (droppedFiles: File[], replacedTableId: string | null) => boolean
) {
	let isCarryingFiles = $state(false);
	let replaceTargetTableId = $state<string | null>(null);

	// The browser reports entering and leaving every element the files pass over, so the files have
	// only left the page once each enter has been matched by a leave.
	let enteredElementCount = 0;

	function handleEnter(dragEvent: DragEvent): void {
		if (!carriesFiles(dragEvent)) return;
		enteredElementCount += 1;
		isCarryingFiles = true;
	}

	function handleLeave(): void {
		enteredElementCount = Math.max(0, enteredElementCount - 1);
		if (enteredElementCount === 0) stopCarrying();
	}

	// Without preventDefault the browser refuses the drop and opens the file instead.
	function handleOver(dragEvent: DragEvent): void {
		dragEvent.preventDefault();
		replaceTargetTableId = findReplaceTarget(dragEvent);
	}

	function handleDrop(dragEvent: DragEvent): void {
		dragEvent.preventDefault();
		const droppedFiles = [...(dragEvent.dataTransfer?.files ?? [])];
		const replacedTableId = findReplaceTarget(dragEvent);
		stopCarrying();

		const dropPlace = replacedTableId ? ` onto ${replacedTableId}` : '';
		console.log(`[fileDrop] ${droppedFiles.length} files dropped${dropPlace}`);
		if (droppedFiles.length > 0) onFilesDropped(droppedFiles, replacedTableId);
	}

	function stopCarrying(): boolean {
		enteredElementCount = 0;
		isCarryingFiles = false;
		replaceTargetTableId = null;
		return true;
	}

	function watchWindow(): () => void {
		window.addEventListener('dragenter', handleEnter);
		window.addEventListener('dragleave', handleLeave);
		window.addEventListener('dragover', handleOver);
		window.addEventListener('drop', handleDrop);

		return () => {
			window.removeEventListener('dragenter', handleEnter);
			window.removeEventListener('dragleave', handleLeave);
			window.removeEventListener('dragover', handleOver);
			window.removeEventListener('drop', handleDrop);
		};
	}

	return {
		get isCarryingFiles() {
			return isCarryingFiles;
		},
		get replaceTargetTableId() {
			return replaceTargetTableId;
		},
		watchWindow
	};
}

function carriesFiles(dragEvent: DragEvent): boolean {
	return dragEvent.dataTransfer?.types.includes('Files') ?? false;
}

function findReplaceTarget(dragEvent: DragEvent): string | null {
	// The target can be the document itself, which has no closest().
	const hoveredElement = dragEvent.target as Element | null;
	const replaceZone = hoveredElement?.closest?.<HTMLElement>('[data-replace-table]');
	return replaceZone?.dataset.replaceTable ?? null;
}
