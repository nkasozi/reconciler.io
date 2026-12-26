<script lang="ts">
	import { popIn } from '../motion';
	import type { WorkflowFile } from '../workflow/workflowModel';
	import DropIllustration from './DropIllustration.svelte';

	type DropAreaProps = {
		firstFile: WorkflowFile | null;
		busyMessage: string;
		isCarryingFiles: boolean;
		onChooseFilesRequested: () => boolean;
		onFirstFileRemoved: () => boolean;
	};

	let {
		firstFile,
		busyMessage,
		isCarryingFiles,
		onChooseFilesRequested,
		onFirstFileRemoved
	}: DropAreaProps = $props();

	let isBusy = $derived(busyMessage !== '');
	let canStartOver = $derived(firstFile !== null && !isBusy);
	let surfaceClass = $derived(
		isCarryingFiles ? 'scale-[1.03] bg-green-500 shadow-2xl' : 'bg-gray-800 hover:bg-gray-700'
	);
	let outlineClass = $derived(
		isCarryingFiles ? 'is-marching stroke-gray-900' : 'stroke-gray-500 group-hover:stroke-green-500'
	);
	let titleClass = $derived(isCarryingFiles ? 'text-gray-900' : 'text-white');
	let invitation = $derived(describeInvitation(isCarryingFiles, firstFile !== null));

	function describeInvitation(isOverDropArea: boolean, hasFirstFile: boolean): string {
		if (isOverDropArea) return 'Let go';
		if (hasFirstFile) return 'Now drop the file to check it against';
		return 'Drop two or more files here';
	}
</script>

<button
	type="button"
	disabled={isBusy}
	onclick={onChooseFilesRequested}
	class="group rounded-card relative flex min-h-60 w-full flex-col items-center justify-center gap-3 p-6 text-center transition-all duration-300 ease-[var(--ease-spring)] {surfaceClass}"
>
	<svg
		class="pointer-events-none absolute top-0 left-0 h-full w-full overflow-visible"
		aria-hidden="true"
	>
		<rect
			width="100%"
			height="100%"
			rx="8"
			fill="none"
			stroke-width="2.5"
			stroke-dasharray="10 8"
			class="drop-outline {outlineClass}"
		/>
	</svg>

	{#if isBusy}
		<span class="h-10 w-10 animate-spin rounded-full border-4 border-gray-600 border-t-green-500"
		></span>
		<span class="text-lg font-bold text-white" aria-live="polite">{busyMessage}…</span>
	{:else}
		<DropIllustration firstFileLetter={firstFile?.fileLetter ?? null} {isCarryingFiles} />
		<span class="text-xl font-extrabold {titleClass}">{invitation}</span>
		<span
			class="max-w-md text-sm text-balance {isCarryingFiles ? 'text-gray-900' : 'text-gray-300'}"
		>
			{#if firstFile}
				<strong class={titleClass}>{firstFile.overview.fileName}</strong> is ready, with
				{firstFile.overview.rowCount.toLocaleString()} rows.
			{:else}
				or click to choose them. Excel, CSV, PDF, bank downloads, even a photo.
			{/if}
		</span>
	{/if}
</button>

{#if canStartOver}
	<button
		type="button"
		class="rounded-control absolute top-3 right-3 bg-gray-700 px-2.5 py-1 text-sm font-bold text-gray-200 hover:bg-red-400 hover:text-gray-900"
		onclick={onFirstFileRemoved}
		in:popIn
	>
		Start over
	</button>
{/if}

<style>
	.drop-outline {
		transition: stroke 0.3s;
	}
	.drop-outline.is-marching {
		animation: march 0.6s linear infinite;
	}
	@keyframes march {
		to {
			stroke-dashoffset: -18;
		}
	}
</style>
