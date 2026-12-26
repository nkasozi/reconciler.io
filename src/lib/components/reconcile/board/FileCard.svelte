<script lang="ts">
	import { fileLetterColor } from '../workflow/fileLetters';
	import { shortFileName } from '../workflow/workflowLabels';
	import type { WorkflowFile } from '../workflow/workflowModel';
	import type { DraggedCard } from './boardActions';
	import { buildFileCard } from './boardCards';
	import type { DropChoice } from './dropChoices';
	import DropZones from './DropZones.svelte';

	type FileCardProps = {
		file: WorkflowFile;
		isUnused: boolean;
		isLifted: boolean;
		isFileFromComputerOverCard: boolean;
		dropChoices: DropChoice[];
		hoveredDropKey: string | null;
		onCardGrabbed: (pointerEvent: PointerEvent, draggedCard: DraggedCard) => boolean;
		onMenuRequested: (cardElement: HTMLElement, card: DraggedCard) => boolean;
	};
	type CardClickEvent = MouseEvent & { currentTarget: HTMLButtonElement };

	let {
		file,
		isUnused,
		isLifted,
		isFileFromComputerOverCard,
		dropChoices,
		hoveredDropKey,
		onCardGrabbed,
		onMenuRequested
	}: FileCardProps = $props();

	let shortName = $derived(shortFileName(file.overview));
	let fileDetail = $derived(
		isUnused ? 'Drag me onto another card' : `${file.overview.rowCount.toLocaleString()} rows`
	);
	let outlineClass = $derived(
		isUnused ? 'animate-soft-pulse ring-2 ring-orange-400' : 'ring-gray-700 hover:ring-blue-500'
	);
	// Two choices share the card's width, which leaves room for the letter only.
	let dropTargetName = $derived(
		dropChoices.length === 1 ? `${file.fileLetter} · ${shortName}` : file.fileLetter
	);

	function grabCard(pointerEvent: PointerEvent): boolean {
		return onCardGrabbed(pointerEvent, buildFileCard(file));
	}

	function openMenu(clickEvent: CardClickEvent): boolean {
		return onMenuRequested(clickEvent.currentTarget, buildFileCard(file));
	}
</script>

<div class="relative" data-replace-table={file.tableId}>
	<button
		type="button"
		onpointerdown={grabCard}
		onclick={openMenu}
		title="Drag onto another card, or click for more"
		class="group rounded-card flex w-full cursor-grab touch-pan-x items-center gap-2.5 bg-gray-900 p-2.5 text-left shadow-md ring-1 transition-all duration-300 ease-[var(--ease-spring)] select-none hover:-translate-y-0.5 hover:shadow-xl active:cursor-grabbing
			{isLifted ? 'scale-95 opacity-30' : ''} {outlineClass}"
	>
		<span
			class="rounded-control flex h-9 w-9 shrink-0 items-center justify-center text-base font-extrabold text-gray-900 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 {fileLetterColor(
				file.fileLetter
			)}"
		>
			{file.fileLetter}
		</span>
		<span class="min-w-0 flex-1">
			<span class="block truncate text-sm font-bold text-white">{shortName}</span>
			<span class="block truncate text-xs {isUnused ? 'text-orange-300' : 'text-gray-400'}">
				{fileDetail}
			</span>
		</span>
		<span class="text-gray-400 transition-colors group-hover:text-gray-300" aria-hidden="true">
			⠿
		</span>
	</button>

	{#if isFileFromComputerOverCard}
		<div
			class="rounded-card pointer-events-none absolute -inset-1 z-30 flex items-center justify-center border-2 border-dashed border-white bg-orange-500 text-sm font-extrabold text-gray-900"
		>
			⟳ Replace {file.fileLetter} with this
		</div>
	{:else if dropChoices.length > 0}
		<DropZones {dropChoices} {hoveredDropKey} targetName={dropTargetName} />
	{/if}
</div>
