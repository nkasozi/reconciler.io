<script lang="ts">
	import { scrollProgress } from '../../motion/scrollProgress';
	import type { LitWord } from './litWords';

	type LitStatementProps = { words: LitWord[] };

	let { words }: LitStatementProps = $props();

	const WHILE_BEING_READ = {
		startsWhenTopReaches: 0.85,
		endsWhenBottomReaches: 0.6
	};
</script>

<section class="bg-brand-mist px-4 pt-16 pb-32 sm:px-6 sm:pt-24 sm:pb-48">
	<p
		class="font-display text-brand-ink mx-auto max-w-5xl text-center text-4xl leading-[1.25] font-extrabold tracking-[-0.02em] text-balance sm:text-6xl sm:leading-[1.25]"
		style="--word-count: {words.length}"
		use:scrollProgress={WHILE_BEING_READ}
	>
		<span class="sr-only">{words.map((word) => word.text).join(' ')}</span>
		{#each words as word, wordPosition (wordPosition)}
			<span
				class="word relative mx-[0.13em] inline-block"
				style="--word-position: {wordPosition}"
				aria-hidden="true"
			>
				{#if word.highlightClass}
					<span
						class="highlight rounded-control absolute inset-x-[-0.13em] inset-y-[0.04em] {word.highlightClass}"
					></span>
				{/if}
				<span class="relative">{word.text}</span>
			</span>
		{/each}
	</p>
</section>

<style>
	/* Each word has its own slice of the scroll, overlapping its neighbours by a few words. */
	.word {
		--lit: clamp(0, (var(--progress, 1) * (var(--word-count) + 3) - var(--word-position)) / 3, 1);
		opacity: calc(0.14 + 0.86 * var(--lit));
		transform: translateY(calc((1 - var(--lit)) * 0.35em));
	}
	.highlight {
		transform: scaleX(var(--lit)) rotate(-1deg);
		transform-origin: left;
	}
</style>
