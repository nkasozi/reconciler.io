<script lang="ts">
	import type { SavedReconciliation } from '../../../ports/reconciliationRepository';
	import SavedReconciliationSummary from './SavedReconciliationSummary.svelte';

	type SavedReconciliationItemProps = {
		record: SavedReconciliation;
		isActive: boolean;
		currentTime: number;
		isCentered?: boolean;
		onOpenRequested: (reconciliationId: string) => boolean;
		onRenamed: (reconciliationId: string, newTitle: string) => boolean;
		onDeleted: (reconciliationId: string) => boolean;
	};

	const DELETE_CONFIRMATION_IN_MILLISECONDS = 3000;

	let {
		record,
		isActive,
		currentTime,
		isCentered = false,
		onOpenRequested,
		onRenamed,
		onDeleted
	}: SavedReconciliationItemProps = $props();

	let isRenaming = $state(false);
	let isConfirmingDelete = $state(false);
	let draftTitle = $state('');

	let surfaceClass = $derived(isActive ? 'bg-gray-700 ring-2 ring-blue-500' : 'hover:bg-gray-800');
	// With a mouse the actions appear on hover. On touch screens they always show.
	let actionsVisibilityClass = $derived(
		isConfirmingDelete ? 'opacity-100' : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100'
	);
	let deleteButtonClass = $derived(
		isConfirmingDelete
			? 'bg-red-400 text-gray-900'
			: 'text-gray-400 hover:bg-gray-600 hover:text-red-300'
	);

	function openRecord(): boolean {
		return onOpenRequested(record.reconciliationId);
	}

	function startRenaming(clickEvent: MouseEvent): boolean {
		clickEvent.stopPropagation();
		draftTitle = record.title;
		isRenaming = true;
		return true;
	}

	/** Removing the box also blurs it, so this runs again after Enter and after Escape. */
	function finishRenaming(): boolean {
		if (!isRenaming) return false;
		isRenaming = false;

		const trimmedTitle = draftTitle.trim();
		const isNewTitle = trimmedTitle !== '' && trimmedTitle !== record.title;
		return isNewTitle ? onRenamed(record.reconciliationId, draftTitle) : false;
	}

	function handleTitleKey(keyboardEvent: KeyboardEvent): boolean {
		switch (keyboardEvent.key) {
			case 'Enter':
				return finishRenaming();
			case 'Escape':
				isRenaming = false;
				return true;
			default:
				return false;
		}
	}

	function requestDelete(clickEvent: MouseEvent): boolean {
		clickEvent.stopPropagation();
		if (isConfirmingDelete) return onDeleted(record.reconciliationId);

		isConfirmingDelete = true;
		setTimeout(() => (isConfirmingDelete = false), DELETE_CONFIRMATION_IN_MILLISECONDS);
		return true;
	}

	function focusOnMount(inputElement: HTMLInputElement): void {
		inputElement.focus();
		inputElement.select();
	}
</script>

<div class="group rounded-control relative transition-all duration-200 {surfaceClass}">
	{#if isRenaming}
		<div class="p-2">
			<input
				use:focusOnMount
				bind:value={draftTitle}
				onblur={finishRenaming}
				onkeydown={handleTitleKey}
				class="rounded-control w-full border-blue-400 bg-gray-900 px-2 py-1 text-sm text-white focus:ring-blue-400"
				aria-label="Name this reconciliation"
			/>
		</div>
	{:else}
		<button
			type="button"
			class="block w-full p-2.5 {isCentered ? 'px-3 pt-8 text-center' : 'pr-14 text-left'}"
			onclick={openRecord}
		>
			<SavedReconciliationSummary {record} {currentTime} {isCentered} />
		</button>

		<span
			class="absolute top-1.5 right-1.5 flex gap-0.5 transition-opacity duration-200 {actionsVisibilityClass}"
		>
			<button
				type="button"
				class="rounded-control px-1.5 py-0.5 text-xs text-gray-400 hover:bg-gray-600 hover:text-white"
				aria-label="Rename"
				title="Rename"
				onclick={startRenaming}
			>
				✎
			</button>
			<button
				type="button"
				class="rounded-control px-1.5 py-0.5 text-xs font-bold transition-all {deleteButtonClass}"
				aria-label="Delete"
				title="Delete"
				onclick={requestDelete}
			>
				{isConfirmingDelete ? 'Delete?' : '🗑'}
			</button>
		</span>
	{/if}
</div>
