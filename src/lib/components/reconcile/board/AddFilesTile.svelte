<script lang="ts">
	import type { DropChoice } from './dropChoices';
	import DropZones from './DropZones.svelte';

	type AddFilesTileProps = {
		dropChoices: DropChoice[];
		hoveredDropKey: string | null;
		onAddFilesRequested: () => boolean;
	};

	let { dropChoices, hoveredDropKey, onAddFilesRequested }: AddFilesTileProps = $props();
</script>

<div class="relative mx-auto mt-1 w-60">
	<button
		type="button"
		onclick={onAddFilesRequested}
		class="group rounded-card flex h-10 w-full items-center justify-center gap-2 border-2 border-dashed border-gray-600 text-sm font-bold text-gray-300 transition-all duration-300 ease-[var(--ease-spring)] hover:border-green-500 hover:text-white active:scale-95"
	>
		<svg
			viewBox="0 0 16 16"
			class="h-4 w-4 transition-transform duration-300 group-hover:rotate-90"
			fill="none"
			stroke="currentColor"
			stroke-width="2.5"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M8 2v12M2 8h12" />
		</svg>
		Add files
	</button>

	{#if dropChoices.length > 0}
		<DropZones {dropChoices} {hoveredDropKey} />
	{/if}
</div>
