<script lang="ts">
	import BrandMark from '../../BrandMark.svelte';
	import { scrollProgress } from '../../motion/scrollProgress';
	import MatchBurst from './MatchBurst.svelte';

	type ClosingCallProps = {
		title: string;
		description: string;
		secondLink?: { href: string; label: string };
	};

	let { title, description, secondLink }: ClosingCallProps = $props();

	const WHILE_COMING_TOGETHER = {
		startsWhenTopReaches: 0.9,
		endsWhenBottomReaches: 1
	};
	const TOGETHER_FROM = 0.985;

	let isTogether = $state(false);

	function followProgress(progress: number): void {
		isTogether = progress >= TOGETHER_FROM;
	}
</script>

<section
	class="closing bg-brand-violet relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pt-28 pb-10 text-center sm:px-6 sm:pt-32 sm:pb-16"
	use:scrollProgress={{ ...WHILE_COMING_TOGETHER, onProgress: followProgress }}
>
	<div class="relative flex justify-center">
		{#if isTogether}<MatchBurst />{/if}
		<span class="mark relative flex" class:is-together={isTogether}>
			<BrandMark sizeClass="h-28 w-28 sm:h-52 sm:w-52" />
		</span>
	</div>
	<h2
		class="font-display relative mt-7 max-w-4xl text-5xl leading-none font-extrabold tracking-[-0.03em] text-balance text-white sm:mt-10 sm:text-7xl"
	>
		{title}
	</h2>
	<p class="relative mt-6 max-w-xl text-lg text-balance text-white sm:text-xl">
		{description}
	</p>
	<div class="relative mt-9 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
		<a
			href="/reconcile"
			class="rounded-control bg-brand-orange text-brand-ink hover:bg-brand-mint inline-flex h-16 w-full items-center justify-center px-10 text-xl font-extrabold transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:scale-105 active:scale-95 sm:w-auto"
		>
			Reconcile files
		</a>
		{#if secondLink}
			<a
				href={secondLink.href}
				class="rounded-control text-brand-violet inline-flex h-16 w-full items-center justify-center bg-white px-10 text-xl font-extrabold transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:scale-105 active:scale-95 sm:w-auto"
			>
				{secondLink.label}
			</a>
		{/if}
	</div>
</section>

<style>
	.closing {
		--spread: calc((1 - var(--progress, 1)) * 2.6);
	}
	.is-together {
		animation: thump 0.6s var(--ease-spring);
	}
	@keyframes thump {
		0% {
			transform: scale(0.86);
		}
		45% {
			transform: scale(1.12);
		}
	}
</style>
