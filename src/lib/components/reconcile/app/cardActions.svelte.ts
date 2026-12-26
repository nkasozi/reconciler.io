import type { StageInput } from '$lib/engine/workflowTypes';
import { interpretDrop, type DraggedCard } from '../board/boardActions';
import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';

export type OpenCardMenu = {
	card: DraggedCard;
	anchorBox: { left: number; bottom: number };
};

export type CardActionDependencies = {
	workspace: WorkspaceSession;
	openFileChooser: () => boolean;
};

/** What dropping a card does, and the menu that offers the same choices without dragging. */
export function createCardActions({ workspace, openFileChooser }: CardActionDependencies) {
	let openMenu = $state<OpenCardMenu | null>(null);
	let inputWaitingForNewFile: StageInput | null = null;

	function showMenu(cardElement: HTMLElement, card: DraggedCard): boolean {
		const { left, bottom } = cardElement.getBoundingClientRect();
		openMenu = {
			card,
			anchorBox: { left, bottom }
		};
		return true;
	}

	function closeMenu(): boolean {
		openMenu = null;
		return true;
	}

	function chooseFiles(matchWithInput: StageInput | null = null): boolean {
		inputWaitingForNewFile = matchWithInput;
		return openFileChooser();
	}

	function takeChosenFiles(changeEvent: Event): boolean {
		const fileInput = changeEvent.currentTarget as HTMLInputElement;
		const chosenFiles = [...(fileInput.files ?? [])];

		// Without this, choosing the same file twice in a row does nothing.
		fileInput.value = '';
		if (chosenFiles.length === 0) return false;

		void workspace.addFiles(chosenFiles, inputWaitingForNewFile);
		return true;
	}

	function takeDroppedFiles(droppedFiles: File[], replacedTableId: string | null): boolean {
		closeMenu();
		if (replacedTableId) return replaceFile(replacedTableId, droppedFiles[0]);

		void workspace.addFiles(droppedFiles);
		return true;
	}

	function replaceFile(tableId: string, newerFile: File): boolean {
		closeMenu();
		void workspace.replaceFile(tableId, newerFile);
		return true;
	}

	function removeFile(tableId: string): boolean {
		closeMenu();
		void workspace.removeFile(tableId);
		return true;
	}

	function dropCard(card: DraggedCard, dropKey: string): boolean {
		closeMenu();
		const command = interpretDrop(card, dropKey);
		if (!command) return false;

		switch (command.commandKind) {
			case 'match':
				void workspace.matchInputs(command.leftInput, command.rightInput);
				return true;
			case 'combine':
				void workspace.combineFiles(command.tableId, command.intoTableId);
				return true;
			case 'match_with_new_file':
				return chooseFiles(command.leftInput);
		}
	}

	return {
		get openMenu(): OpenCardMenu | null {
			return openMenu;
		},
		showMenu,
		closeMenu,
		chooseFiles,
		takeChosenFiles,
		takeDroppedFiles,
		replaceFile,
		removeFile,
		dropCard
	};
}

export type CardActions = ReturnType<typeof createCardActions>;
