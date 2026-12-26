<script lang="ts">
	import DealtCard from '../shared/DealtCard.svelte';

	type SmallThing = { title: string; description: string; colorClass: string };

	const SMALL_THINGS: SmallThing[] = [
		{
			title: 'Close enough counts',
			description:
				'Allow a few days or a few cents of difference, or text that is nearly the same.',
			colorClass: 'bg-brand-mint'
		},
		{
			title: 'Debits and credits',
			description: 'Two money columns on one side and one on the other? It combines them.',
			colorClass: 'bg-brand-orange'
		},
		{
			title: 'Add rows up',
			description: 'Total many sales by day or branch before matching them to one deposit.',
			colorClass: 'bg-brand-cyan'
		},
		{
			title: 'See it as a sheet',
			description: 'Look at every row side by side, with the cells that disagree coloured in.',
			colorClass: 'bg-brand-coral'
		},
		{
			title: 'It remembers',
			description: 'Past reconciliations are saved on your device. Close the tab and come back.',
			colorClass: 'bg-brand-lilac'
		},
		{
			title: 'Excel report',
			description: 'Download everything it found in one workbook, ready to send.',
			colorClass: 'bg-brand-mint'
		}
	];
	const CARDS_PER_ROW = 3;
</script>

<section class="bg-brand-ink overflow-hidden px-4 py-28 text-center sm:px-6 sm:py-40">
	<h2
		class="mx-auto max-w-3xl text-5xl leading-none font-extrabold tracking-[-0.03em] text-balance text-white sm:text-7xl"
	>
		And the small things
	</h2>
	<ul class="mx-auto mt-14 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each SMALL_THINGS as smallThing, cardPosition (smallThing.title)}
			<DealtCard cardPosition={cardPosition % CARDS_PER_ROW} cardCount={CARDS_PER_ROW}>
				<div
					class="rounded-card text-brand-ink flex h-full flex-col items-center justify-center px-6 py-10 transition-transform duration-500 ease-[var(--ease-spring)] hover:scale-105 hover:-rotate-2 {smallThing.colorClass}"
				>
					<h3 class="text-3xl leading-none font-extrabold text-balance">{smallThing.title}</h3>
					<p class="mt-3 font-semibold text-balance">{smallThing.description}</p>
				</div>
			</DealtCard>
		{/each}
	</ul>
</section>
