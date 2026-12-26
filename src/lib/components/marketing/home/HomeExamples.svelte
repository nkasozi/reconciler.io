<script lang="ts">
	import { SAMPLE_RECIPES } from '$lib/engine/sampleRecipes';
	import DealtCard from '../shared/DealtCard.svelte';
	import ExampleCard from './ExampleCard.svelte';

	const CARD_COLOR_CLASSES = [
		'bg-brand-orange',
		'bg-brand-cyan',
		'bg-brand-coral',
		'bg-brand-mint'
	];
</script>

<section class="bg-brand-ink overflow-hidden px-4 py-28 text-center sm:px-6 sm:py-40">
	<h2
		class="font-display mx-auto max-w-3xl text-5xl leading-none font-extrabold tracking-[-0.03em] text-balance text-white sm:text-7xl"
	>
		See it on something like yours
	</h2>
	<p class="mt-5 text-lg text-balance text-white sm:text-xl">
		Each of these opens a finished example you can poke around in.
	</p>

	<ul class="mx-auto mt-14 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each SAMPLE_RECIPES as recipe, cardPosition (recipe.recipeId)}
			<DealtCard {cardPosition} cardCount={SAMPLE_RECIPES.length}>
				<ExampleCard {recipe} colorClass={CARD_COLOR_CLASSES[cardPosition]} />
			</DealtCard>
		{/each}
	</ul>
</section>
