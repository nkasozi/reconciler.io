<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { slide } from 'svelte/transition';
	import type { Question } from './questions';

	type QuestionListProps = { questions: Question[] };

	let { questions }: QuestionListProps = $props();

	const COLOR_CLASSES = [
		'bg-brand-orange',
		'bg-brand-cyan',
		'bg-brand-coral',
		'bg-brand-mint',
		'bg-brand-lilac'
	];

	let openPosition = $state<number | null>(0);
	let slideDuration = $derived(prefersReducedMotion.current ? 0 : 320);

	function toggleQuestion(questionPosition: number): void {
		openPosition = openPosition === questionPosition ? null : questionPosition;
	}

	function surfaceClass(questionPosition: number): string {
		if (openPosition !== questionPosition) return 'bg-white hover:-translate-y-0.5';
		return `scale-[1.02] ${COLOR_CLASSES[questionPosition % COLOR_CLASSES.length]}`;
	}
</script>

<section class="bg-brand-mist text-brand-ink px-4 py-24 text-center sm:px-6 sm:py-32">
	<h2 class="text-5xl leading-none font-extrabold tracking-[-0.03em] sm:text-7xl">
		Good questions
	</h2>
	<ul class="mx-auto mt-12 max-w-3xl space-y-3">
		{#each questions as { question, answer }, questionPosition (question)}
			{@const isOpen = openPosition === questionPosition}
			<li
				class="rounded-card transition-all duration-500 ease-[var(--ease-spring)] {surfaceClass(
					questionPosition
				)}"
			>
				<h3>
					<button
						type="button"
						class="flex w-full items-center gap-4 px-5 py-5 text-lg font-extrabold sm:px-7 sm:text-2xl"
						aria-expanded={isOpen}
						onclick={() => toggleQuestion(questionPosition)}
					>
						<span class="w-6 shrink-0" aria-hidden="true"></span>
						<span class="flex-1 text-balance">{question}</span>
						<span
							class="w-6 shrink-0 text-3xl leading-none transition-transform duration-500 ease-[var(--ease-spring)]"
							class:rotate-45={isOpen}
							aria-hidden="true">+</span
						>
					</button>
				</h3>
				{#if isOpen}
					<div transition:slide={{ duration: slideDuration, easing: cubicOut }}>
						<p class="mx-auto max-w-2xl px-5 pb-6 font-medium text-balance sm:px-7 sm:text-lg">
							{answer}
						</p>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
</section>
