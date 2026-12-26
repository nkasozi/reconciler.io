<script lang="ts">
	import { SAMPLE_RECIPES } from '$lib/engine/sampleRecipes';
	import { buildExampleUrl } from '../../reconcile/navigation/appLocation';
	import { fileLetterColor } from '../../reconcile/workflow/fileLetters';
</script>

<section class="mx-auto mt-24 max-w-6xl px-4 text-center sm:mt-32 sm:px-6">
	<h2 class="text-3xl font-black tracking-tight text-balance text-white sm:text-4xl">
		See it on something like yours
	</h2>
	<p class="mt-3 text-lg text-balance text-gray-300">
		Each of these opens a finished example you can poke around in.
	</p>

	<ul class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each SAMPLE_RECIPES as recipe (recipe.recipeId)}
			<li>
				<a
					href={buildExampleUrl(recipe.recipeId)}
					class="group rounded-card flex h-full flex-col items-center bg-gray-800 p-6 ring-1 ring-gray-700 transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:shadow-2xl hover:ring-green-500"
				>
					<span
						class="flex h-12 items-center gap-4 transition-[gap] duration-500 ease-[var(--ease-spring)] group-hover:gap-1"
						aria-hidden="true"
					>
						{#each recipe.sideLetters as sideLetters (sideLetters.join())}
							<span class="flex flex-col gap-0.5">
								{#each sideLetters as fileLetter (fileLetter)}
									<span
										class="rounded-control flex w-10 items-center justify-center text-sm font-extrabold text-white
											{sideLetters.length > 1 ? 'h-5' : 'h-10'} {fileLetterColor(fileLetter)}"
									>
										{fileLetter}
									</span>
								{/each}
							</span>
						{/each}
					</span>
					<h3 class="mt-4 text-lg font-extrabold text-balance text-white">{recipe.recipeTitle}</h3>
					<p class="mt-1.5 flex-1 text-sm text-balance text-gray-300">
						For {recipe.whoItIsFor.toLowerCase()}
					</p>
					<span class="mt-4 text-sm font-bold text-green-300">Open the example</span>
				</a>
			</li>
		{/each}
	</ul>
</section>
