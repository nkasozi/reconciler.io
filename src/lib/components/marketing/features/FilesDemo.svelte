<script lang="ts">
	const FILE_KINDS = ['Excel', 'CSV', 'PDF', 'Photo', 'OFX', 'QIF', 'ODS'];
	const MIDDLE_POSITION = (FILE_KINDS.length - 1) / 2;
</script>

<!-- A hand of files that closes into one pile and fans out again. -->
<div class="relative flex h-full w-full items-center justify-center">
	{#each FILE_KINDS as fileKind, filePosition (fileKind)}
		<span
			class="file rounded-card font-display bg-brand-ink absolute flex h-40 w-28 items-end justify-start pb-4 pl-1.5 text-sm font-extrabold text-white shadow-2xl sm:h-48 sm:w-36 sm:pl-3 sm:text-2xl"
			style="--fan: {filePosition - MIDDLE_POSITION}; --order: {filePosition}"
		>
			{fileKind}
		</span>
	{/each}
</div>

<style>
	.file {
		--step: 2.4rem;
		border-top: 0.75rem solid var(--color-brand-orange);
		transform-origin: bottom center;
		transform: translateX(calc(var(--fan) * var(--step))) rotate(calc(var(--fan) * 6deg));
		animation: fan-out 4.5s calc(var(--order) * 45ms) infinite;
	}
	.file:nth-child(3n + 2) {
		border-color: var(--color-brand-coral);
	}
	.file:nth-child(3n) {
		border-color: var(--color-brand-mint);
	}
	@media (min-width: 40rem) {
		.file {
			--step: 5rem;
		}
	}
	@keyframes fan-out {
		0%,
		12%,
		100% {
			transform: translateX(0) rotate(calc(var(--fan) * 1.5deg));
			animation-timing-function: var(--ease-spring);
		}
		35%,
		80% {
			transform: translateX(calc(var(--fan) * var(--step))) rotate(calc(var(--fan) * 6deg));
			animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3);
		}
	}
</style>
