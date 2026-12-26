<script lang="ts">
	import { chooseByCount } from '../countWording';
	import { fileLetterColor } from '../workflow/fileLetters';
	import type { SavedReconciliation } from '../../../ports/reconciliationRepository';
	import { describeTimeAgo } from './timeAgo';

	type SavedReconciliationSummaryProps = {
		record: SavedReconciliation;
		currentTime: number;
		isCentered: boolean;
	};

	const MAXIMUM_LETTERS_SHOWN = 6;

	let { record, currentTime, isCentered }: SavedReconciliationSummaryProps = $props();

	let headline = $derived(record.headline);
	let shownFiles = $derived(record.files.slice(0, MAXIMUM_LETTERS_SHOWN));
	let matchCountText = $derived(
		`${record.stages.length} ${chooseByCount(record.stages.length, 'match', 'matches')}`
	);
</script>

<span class="block truncate text-sm font-bold text-white">{record.title}</span>

<span class="mt-1.5 flex items-center gap-1 {isCentered ? 'justify-center' : ''}">
	{#each shownFiles as savedFile (savedFile.tableId)}
		<span
			class="flex h-4 w-4 items-center justify-center rounded-sm text-[9px] font-extrabold text-gray-900 {fileLetterColor(
				savedFile.fileLetter
			)}"
			title={savedFile.fileName}
		>
			{savedFile.fileLetter}
		</span>
	{/each}
	<span class="ml-1 truncate text-xs text-gray-400">
		{matchCountText} · {describeTimeAgo(record.updatedAt, currentTime)}
	</span>
</span>

{#if headline}
	<span class="mt-1.5 block text-xs">
		<span class="text-green-400">{headline.matchedCount} matched</span>
		{#if headline.attentionCount > 0}
			<span class="text-orange-400">· {headline.attentionCount} to check</span>
		{/if}
	</span>
{:else}
	<span class="mt-1 block text-[11px] text-gray-400">Not run yet</span>
{/if}
