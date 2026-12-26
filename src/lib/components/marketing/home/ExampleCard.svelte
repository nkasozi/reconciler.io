<script lang="ts">
	import type { SampleRecipe } from '$lib/engine/sampleRecipes';
	import { trackPointer } from '../../motion/pointerTracking';
	import { buildExampleUrl } from '../../reconcile/navigation/appLocation';

	type ExampleCardProps = { recipe: SampleRecipe; colorClass: string };

	let { recipe, colorClass }: ExampleCardProps = $props();
</script>

<div class="stage h-full" use:trackPointer>
	<a
		href={buildExampleUrl(recipe.recipeId)}
		class="card group rounded-card text-brand-ink flex h-full flex-col items-center p-7 text-center {colorClass}"
	>
		<span class="files flex h-20 items-center" aria-hidden="true">
			{#each recipe.sideLetters as sideLetters, sidePosition (sideLetters.join())}
				<span
					class="file-side flex flex-col gap-1"
					style="--side-offset: {sidePosition - (recipe.sideLetters.length - 1) / 2}"
				>
					{#each sideLetters as fileLetter (fileLetter)}
						<span
							class="rounded-control font-display flex w-14 items-center justify-center bg-white text-xl font-extrabold
								{sideLetters.length > 1 ? 'h-7' : 'h-15'}"
						>
							{fileLetter}
						</span>
					{/each}
				</span>
			{/each}
		</span>
		<h3 class="font-display mt-5 text-2xl leading-tight font-extrabold text-balance">
			{recipe.recipeTitle}
		</h3>
		<p class="mt-2 flex-1 font-semibold text-balance">For {recipe.whoItIsFor.toLowerCase()}</p>
		<span
			class="rounded-control bg-brand-ink mt-6 px-4 py-2 text-sm font-bold text-white transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-110"
		>
			Open the example
		</span>
	</a>
</div>

<style>
	.stage {
		perspective: 900px;
	}
	.card {
		transform: rotateX(calc(var(--pointer-y, 0) * -11deg))
			rotateY(calc(var(--pointer-x, 0) * 11deg));
		transition: transform 0.35s var(--ease-smooth);
	}
	/* The files keep coming together and springing apart, like the matching they stand for. */
	.file-side {
		animation: meet 3.2s infinite;
	}
	@keyframes meet {
		0%,
		100% {
			transform: translateX(calc(var(--side-offset) * 1.6rem))
				rotate(calc(var(--side-offset) * 12deg));
			animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4);
		}
		35% {
			transform: translateX(calc(var(--side-offset) * 0.15rem));
			animation-timing-function: ease-out;
		}
		42% {
			transform: translateX(calc(var(--side-offset) * 0.6rem));
			animation-timing-function: ease-in;
		}
		49%,
		72% {
			transform: translateX(calc(var(--side-offset) * 0.15rem));
			animation-timing-function: var(--ease-spring);
		}
	}
</style>
