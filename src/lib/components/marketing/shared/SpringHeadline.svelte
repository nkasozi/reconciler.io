<script lang="ts">
	type SpringHeadlineProps = {
		words: string[];
		/** The word that keeps slipping out of line and being put right. */
		crookedWord: string;
		crookedClass?: string;
	};

	let {
		words,
		crookedWord,
		crookedClass = 'bg-brand-coral text-brand-ink'
	}: SpringHeadlineProps = $props();

	const DELAY_BETWEEN_WORDS_IN_MILLISECONDS = 70;
</script>

<h1
	class="font-display mx-auto max-w-4xl text-[3.25rem] leading-[0.98] font-extrabold tracking-[-0.03em] text-balance sm:text-7xl lg:text-8xl"
	aria-label={words.join(' ')}
>
	{#each words as word, wordPosition (wordPosition)}
		<span
			class="word mx-[0.12em] inline-block"
			style="--word-delay: {wordPosition * DELAY_BETWEEN_WORDS_IN_MILLISECONDS}ms"
			aria-hidden="true"
		>
			{#if word === crookedWord}
				<span class="crooked rounded-card inline-block px-3 pb-2 {crookedClass}">{word}</span>
			{:else}
				{word}
			{/if}
		</span>
	{/each}
</h1>

<style>
	.word {
		animation: spring-up 0.8s var(--ease-spring) var(--word-delay) backwards;
	}
	/* The one word that is out of line keeps slipping, and keeps being put right. */
	.crooked {
		transform-origin: left bottom;
		animation: slip 5s 1.4s infinite;
	}
	@keyframes spring-up {
		from {
			opacity: 0;
			transform: translateY(80%) rotate(8deg) scale(0.8);
		}
	}
	@keyframes slip {
		0%,
		55%,
		100% {
			transform: rotate(0);
			animation-timing-function: ease-in;
		}
		10% {
			transform: rotate(9deg);
			animation-timing-function: ease-out;
		}
		15% {
			transform: rotate(5deg);
			animation-timing-function: ease-in-out;
		}
		20%,
		45% {
			transform: rotate(7deg);
			animation-timing-function: var(--ease-spring);
		}
	}
</style>
