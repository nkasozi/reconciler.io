<script lang="ts">
	import { bounceIn } from '../motion';
	import { fileLetterColor } from '../workflow/fileLetters';

	type DropIllustrationProps = {
		firstFileLetter: string | null;
		isCarryingFiles: boolean;
	};

	let { firstFileLetter, isCarryingFiles }: DropIllustrationProps = $props();
</script>

<span
	class="relative h-16 w-28 transition-transform duration-300 ease-[var(--ease-spring)] {isCarryingFiles
		? 'scale-125'
		: 'group-hover:scale-110'}"
	aria-hidden="true"
>
	{#if firstFileLetter}
		<span
			class="rounded-control absolute top-1 left-1 flex h-14 w-12 items-center justify-center text-xl font-extrabold text-gray-900 shadow-lg {fileLetterColor(
				firstFileLetter
			)}"
			in:bounceIn
		>
			{firstFileLetter}
		</span>
		<span
			class="animate-soft-pulse rounded-control absolute top-1 right-1 flex h-14 w-12 items-center justify-center border-2 border-dashed border-gray-400 text-xl font-extrabold text-gray-300"
		>
			B
		</span>
	{:else}
		<span
			class="rounded-control absolute top-1 left-3 flex h-14 w-12 -rotate-12 items-center justify-center bg-blue-500 text-xl font-extrabold text-gray-900 shadow-lg transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6"
		>
			A
		</span>
		<span
			class="rounded-control absolute top-1 right-3 flex h-14 w-12 rotate-12 items-center justify-center bg-red-400 text-xl font-extrabold text-gray-900 shadow-lg transition-transform duration-300 ease-[var(--ease-spring)] group-hover:rotate-6"
		>
			B
		</span>
	{/if}
</span>
