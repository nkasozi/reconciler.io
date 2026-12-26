<script lang="ts">
	import { buildCardMenuGroups } from '../board/cardMenuGroups';
	import CardMenu from '../board/CardMenu.svelte';
	import type { StageState, WorkflowFile } from '../workflow/workflowModel';
	import type { CardActions, OpenCardMenu } from './cardActions.svelte';

	type OpenCardMenuProps = {
		openMenu: OpenCardMenu;
		cardActions: CardActions;
		files: WorkflowFile[];
		stages: StageState[];
	};

	let { openMenu, cardActions, files, stages }: OpenCardMenuProps = $props();
	let card = $derived(openMenu.card);
	let fileTableId = $derived(card.cardKind === 'file' ? card.tableId : null);
	let rowCount = $derived(card.cardKind === 'pile' ? card.rowCount : countRowsInFile(fileTableId));
	let replaceThisFile = $derived(
		fileTableId ? (newerFile: File) => cardActions.replaceFile(fileTableId, newerFile) : null
	);
	let removeThisFile = $derived(fileTableId ? () => cardActions.removeFile(fileTableId) : null);

	function countRowsInFile(tableId: string | null): number {
		return files.find((file) => file.tableId === tableId)?.overview.rowCount ?? 0;
	}

	function chooseTarget(dropKey: string): boolean {
		return cardActions.dropCard(card, dropKey);
	}
</script>

<CardMenu
	menuTitle={card.cardLabel}
	menuSubtitle="{rowCount.toLocaleString()} rows"
	anchorBox={openMenu.anchorBox}
	menuGroups={buildCardMenuGroups(card, files, stages)}
	onChoiceMade={chooseTarget}
	onReplaced={replaceThisFile}
	onRemoved={removeThisFile}
	onClosed={cardActions.closeMenu}
/>
