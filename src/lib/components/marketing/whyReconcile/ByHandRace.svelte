<script lang="ts">
	const ROW_COUNT = 8;
	const ROW_POSITIONS = Array.from({ length: ROW_COUNT }, (_, position) => position);
	const SECONDS_PER_ROW_BY_HAND = 0.85;
	const SECONDS_PER_ROW_BY_RECONCILER = 0.05;
</script>

{#snippet lane(title: string, secondsPerRow: number, tickClass: string)}
	<div class="rounded-card flex-1 bg-white p-3 sm:p-6">
		<h3 class="text-xl font-extrabold sm:text-4xl">{title}</h3>
		<ul class="mt-4 space-y-2 sm:mt-6" aria-hidden="true">
			{#each ROW_POSITIONS as rowPosition (rowPosition)}
				<li class="flex h-7 items-center gap-2 sm:h-9 sm:gap-3">
					<span class="rounded-control bg-brand-mist h-full flex-1"></span>
					<span
						class="tick rounded-control flex aspect-square h-full items-center justify-center font-extrabold {tickClass}"
						style="--tick-delay: {rowPosition * secondsPerRow}s"
					>
						✓
					</span>
					<span class="rounded-control bg-brand-mist h-full flex-1"></span>
				</li>
			{/each}
		</ul>
	</div>
{/snippet}

<section
	class="bg-brand-orange text-brand-ink overflow-hidden px-4 py-28 text-center sm:px-6 sm:py-40"
>
	<h2
		class="mx-auto max-w-4xl text-5xl leading-none font-extrabold tracking-[-0.03em] text-balance sm:text-7xl"
	>
		One of these is you tonight
	</h2>
	<div class="mx-auto mt-12 flex max-w-4xl gap-3 sm:gap-6">
		{@render lane('By hand', SECONDS_PER_ROW_BY_HAND, 'bg-brand-coral')}
		{@render lane('Reconciler', SECONDS_PER_ROW_BY_RECONCILER, 'bg-brand-mint')}
	</div>
	<p class="mx-auto mt-10 max-w-xl text-lg font-semibold text-balance sm:text-2xl">
		We test it on 100,000 rows. That takes a couple of seconds on a laptop.
	</p>
</section>

<style>
	/* Both lanes share one loop, so the quick one is seen waiting for the slow one. */
	.tick {
		animation: tick 8.5s var(--tick-delay) infinite backwards;
	}
	@keyframes tick {
		0% {
			opacity: 0;
			transform: scale(0) rotate(-90deg);
			animation-timing-function: var(--ease-spring);
		}
		5%,
		84% {
			opacity: 1;
			transform: none;
		}
		88%,
		100% {
			opacity: 0;
			transform: scale(0);
		}
	}
</style>
