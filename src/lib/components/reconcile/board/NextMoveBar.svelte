<script lang="ts">
	import type { TableId } from '$lib/engine/workflowTypes';
	import { chooseByCount } from '../countWording';
	import { riseIn } from '../motion';
	import { fileLetterColor } from '../workflow/fileLetters';
	import { labelForInput, shortFileName } from '../workflow/workflowLabels';
	import type { StageState, WorkflowFile } from '../workflow/workflowModel';
	import type { SuggestedPartner } from '../workspace/partnerSuggestions';
	import { listUnusedFiles } from './boardActions';

	type NextMoveBarProps = {
		files: WorkflowFile[];
		stages: StageState[];
		activeStage: StageState | null;
		suggestedPartnerByTableId: Record<TableId, SuggestedPartner>;
		isDragging: boolean;
		onPartnerAccepted: (tableId: TableId, suggestedPartner: SuggestedPartner) => boolean;
		onAddFilesRequested: () => boolean;
	};

	const PRIMARY_ACTION_CLASS =
		'shrink-0 rounded-control bg-green-500 px-3 py-1.5 text-sm font-bold text-gray-900 transition-all duration-200 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-green-600 active:scale-95';

	let {
		files,
		stages,
		activeStage,
		suggestedPartnerByTableId,
		isDragging,
		onPartnerAccepted,
		onAddFilesRequested
	}: NextMoveBarProps = $props();

	let unusedFile = $derived(listUnusedFiles(files, stages)[0] ?? null);
	let suggestedPartner = $derived(
		unusedFile ? (suggestedPartnerByTableId[unusedFile.tableId] ?? null) : null
	);
	let leftoverCount = $derived(countLeftovers(activeStage));

	function countLeftovers(stage: StageState | null): number {
		const categoryCounts = stage?.runSummary?.categoryCounts;
		return categoryCounts ? categoryCounts.only_left + categoryCounts.only_right : 0;
	}

	function acceptSuggestedPartner(): boolean {
		if (!unusedFile || !suggestedPartner) return false;
		return onPartnerAccepted(unusedFile.tableId, suggestedPartner);
	}
</script>

<div
	class="mt-3 flex min-h-11 flex-col items-center justify-center gap-x-3 gap-y-2 text-center text-sm text-balance text-gray-300 md:flex-row"
	aria-live="polite"
>
	{#if isDragging}
		<p in:riseIn={{ distance: 6, duration: 200 }}>
			Drop it on a glowing card. Press Esc to put it back.
		</p>
	{:else if unusedFile && suggestedPartner}
		{#key unusedFile.tableId}
			<p class="flex items-center justify-center gap-2" in:riseIn={{ distance: 6 }}>
				<span
					class="rounded-control hidden h-6 w-6 shrink-0 items-center justify-center text-xs font-extrabold text-gray-900 sm:flex {fileLetterColor(
						unusedFile.fileLetter
					)}"
				>
					{unusedFile.fileLetter}
				</span>
				<span>
					<strong class="text-white">{shortFileName(unusedFile.overview)}</strong> looks like it
					belongs with
					<strong class="text-white"
						>{labelForInput(suggestedPartner.partnerInput, files, stages)}</strong
					>: {suggestedPartner.overlapPercent}% of the references line up.
				</span>
			</p>
			<button type="button" class={PRIMARY_ACTION_CLASS} onclick={acceptSuggestedPartner}>
				Match them
			</button>
		{/key}
	{:else if unusedFile}
		<p in:riseIn={{ distance: 6 }}>
			Drag <strong class="text-white">{shortFileName(unusedFile.overview)}</strong> onto another card
			to match or combine it.
		</p>
	{:else if leftoverCount > 0}
		<p in:riseIn={{ distance: 6 }}>
			Could another file explain the {leftoverCount.toLocaleString()} leftover
			{chooseByCount(leftoverCount, 'row', 'rows')}? Add it, then drag a coloured pile onto it.
		</p>
		<button
			type="button"
			class="rounded-control shrink-0 bg-gray-700 px-3 py-1.5 text-sm font-bold text-white transition-all hover:bg-gray-600 active:scale-95"
			onclick={onAddFilesRequested}
		>
			Add a file
		</button>
	{/if}
</div>
