<script lang="ts">
	import { ACCOUNTING_SYSTEM_SIGNATURES } from '$lib/engine/accountingSystems';
	import { scrollProgress } from '../../motion/scrollProgress';

	const COLOR_CLASSES = [
		'bg-brand-orange',
		'bg-brand-mint',
		'bg-brand-coral',
		'bg-brand-cyan',
		'bg-brand-lilac'
	];
	const SYSTEM_NAMES = ACCOUNTING_SYSTEM_SIGNATURES.map((signature) => signature.systemName);
	const WHILE_TUMBLING_IN = {
		startsWhenTopReaches: 0.95,
		endsWhenBottomReaches: 0.85
	};

	/** Alternates between the two sides, further out for later names, without needing randomness. */
	function startingTurn(namePosition: number): number {
		const direction = namePosition % 2 === 0 ? 1 : -1;
		return direction * (12 + (namePosition % 5) * 7);
	}
</script>

<section
	class="bg-brand-violet relative overflow-hidden px-4 py-28 text-center text-white sm:px-6 sm:py-40"
>
	<h2
		class="mx-auto max-w-4xl text-5xl leading-none font-extrabold tracking-[-0.03em] text-balance sm:text-7xl"
	>
		It already knows these exports
	</h2>
	<p class="mx-auto mt-5 max-w-xl text-lg text-balance sm:text-xl">
		Export from any of them and the columns are recognised. Anything else works too.
	</p>
	<ul
		class="mx-auto mt-12 flex max-w-5xl flex-wrap justify-center gap-2.5 sm:gap-4"
		style="--name-count: {SYSTEM_NAMES.length}"
		use:scrollProgress={WHILE_TUMBLING_IN}
	>
		{#each SYSTEM_NAMES as systemName, namePosition (systemName)}
			<li
				class="name rounded-control font-display text-brand-ink px-4 py-2.5 text-lg font-extrabold sm:px-6 sm:py-4 sm:text-3xl {COLOR_CLASSES[
					namePosition % COLOR_CLASSES.length
				]}"
				style="--name-position: {namePosition}; --turn: {startingTurn(namePosition)}deg"
			>
				{systemName}
			</li>
		{/each}
	</ul>
</section>

<style>
	.name {
		--landed: clamp(
			0,
			(var(--progress, 1) * (var(--name-count) + 6) - var(--name-position)) / 6,
			1
		);
		opacity: var(--landed);
		transform: translateY(calc((1 - var(--landed)) * -14rem))
			rotate(calc((1 - var(--landed)) * var(--turn)));
	}
	.name:hover {
		animation: wiggle 0.5s var(--ease-spring);
	}
</style>
