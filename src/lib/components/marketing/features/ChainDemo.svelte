<script lang="ts">
	const LATER_FILES = ['C', 'D', 'E'];
</script>

<!-- A result gathers one more file at a time, growing as it goes. -->
<div class="font-display flex items-center text-4xl font-extrabold sm:text-6xl">
	<span class="tile rounded-l-card bg-brand-cyan">A</span>
	<span class="tile rounded-r-card bg-brand-orange">B</span>
	{#each LATER_FILES as fileLetter, filePosition (fileLetter)}
		<span
			class="tile joins rounded-card bg-brand-ink ml-2 text-white sm:ml-3"
			style="--join-delay: {filePosition * 0.55}s"
		>
			{fileLetter}
		</span>
	{/each}
</div>

<style>
	.tile {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3.75rem;
		height: 6rem;
	}
	@media (min-width: 40rem) {
		.tile {
			width: 6.5rem;
			height: 9rem;
		}
	}
	.joins {
		animation: join 5s var(--join-delay) infinite backwards;
	}
	@keyframes join {
		0% {
			opacity: 0;
			transform: translate(9rem, -6rem) rotate(50deg);
			animation-timing-function: cubic-bezier(0.5, 0, 0.3, 1);
		}
		16% {
			opacity: 1;
			transform: translateX(-0.5rem) rotate(-4deg);
			animation-timing-function: var(--ease-spring);
		}
		24%,
		72% {
			opacity: 1;
			transform: none;
			animation-timing-function: ease-in;
		}
		86%,
		100% {
			opacity: 0;
			transform: translateY(8rem) rotate(-20deg);
		}
	}
</style>
