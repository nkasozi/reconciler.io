<script lang="ts">
	import { scrollProgress } from '../../motion/scrollProgress';
	import { watchVisibility } from '../../motion/visibility';

	const THINGS_TO_MATCH = [
		'Bank statements',
		'Ledgers',
		'Till reports',
		'Mobile money',
		'Stock counts',
		'Supplier invoices',
		'Delivery notes'
	];
	const FILE_TYPES = [
		'Excel',
		'CSV',
		'PDF',
		'Photos',
		'Bank downloads',
		'QuickBooks',
		'Xero',
		'Sage'
	];
	/** Two identical runs side by side: when the first has gone, the second is where it started. */
	const RUNS = ['first', 'second'];

	const WHILE_ON_SCREEN = {
		startsWhenTopReaches: 1,
		endsWhenBottomReaches: 0
	};

	let isOnScreen = $state(false);

	function updateVisibility(isVisible: boolean): void {
		isOnScreen = isVisible;
	}
</script>

{#snippet band(phrases: string[], colorClass: string, motionClass: string)}
	<div class="band {motionClass} {colorClass} text-brand-ink flex py-3 sm:py-4">
		<div class="scroll-push flex">
			{#each RUNS as run (run)}
				<p
					class="run font-display flex shrink-0 text-3xl font-extrabold whitespace-nowrap sm:text-5xl"
					aria-hidden={run !== RUNS[0]}
				>
					{#each [...phrases, ...phrases] as phrase, phrasePosition (phrasePosition)}
						<span class="px-5 sm:px-8">{phrase}</span>
						<span class="flex items-center" aria-hidden="true">
							<span class="spinner h-5 w-5 rounded-l-full bg-current sm:h-7 sm:w-7"></span>
						</span>
					{/each}
				</p>
			{/each}
		</div>
	</div>
{/snippet}

<section
	class="bg-brand-mist relative z-10 h-48 sm:h-72"
	aria-label="What you can match"
	use:scrollProgress={WHILE_ON_SCREEN}
>
	<div
		class="absolute inset-x-0 -top-10 overflow-x-clip pt-6 pb-10 sm:-top-14"
		class:is-paused={!isOnScreen}
		use:watchVisibility={{ onVisibilityChanged: updateVisibility }}
	>
		{@render band(THINGS_TO_MATCH, 'bg-brand-orange', 'runs-left')}
		{@render band(FILE_TYPES, 'bg-brand-mint', 'runs-right mt-3 sm:mt-6')}
	</div>
</section>

<style>
	/* Wider than the screen, so the tilt never shows an end. */
	.band {
		width: 120%;
		margin-left: -10%;
	}
	.runs-left {
		--push: -26rem;
		transform: rotate(-2.5deg);
	}
	.runs-right {
		--push: 26rem;
		transform: rotate(1.5deg);
	}
	.runs-right .scroll-push {
		margin-left: -40rem;
	}
	.scroll-push {
		transform: translateX(calc(var(--progress, 0) * var(--push)));
		will-change: transform;
	}
	.run {
		/* Ends the scroll value here, so scrolling does not restyle every phrase in the band. */
		--progress: 0;
		animation: run-left 40s linear infinite;
	}
	.runs-right .run {
		animation-direction: reverse;
	}
	.spinner {
		animation: spin-half 3s var(--ease-spring) infinite;
	}
	/* There are dozens of spinners, and turning them out of sight slows the rest of the page. */
	.is-paused :is(.run, .spinner) {
		animation-play-state: paused;
	}
	@keyframes run-left {
		to {
			transform: translateX(-100%);
		}
	}
	@keyframes spin-half {
		50%,
		100% {
			transform: rotate(360deg);
		}
	}
</style>
