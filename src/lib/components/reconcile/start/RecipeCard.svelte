<script lang="ts">
	import type { SampleRecipe } from '$lib/engine/sampleRecipes';
	import { fileLetterColor } from '../workflow/fileLetters';

	type RecipeCardProps = {
		recipe: SampleRecipe;
		isDisabled: boolean;
		onRecipeChosen: (recipe: SampleRecipe) => boolean;
	};

	let { recipe, isDisabled, onRecipeChosen }: RecipeCardProps = $props();

	// Files that are combined into one side are stacked, so each gets half the height.
	function letterHeightClass(sideLetters: string[]): string {
		return sideLetters.length > 1 ? 'h-5' : 'h-9';
	}

	function chooseRecipe(): boolean {
		return onRecipeChosen(recipe);
	}
</script>

<button
	type="button"
	disabled={isDisabled}
	onclick={chooseRecipe}
	class="recipe group rounded-card flex h-full w-full flex-col items-center bg-gray-800 p-5 text-center ring-1 ring-gray-700 transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:shadow-xl hover:ring-green-500 active:scale-[0.98] disabled:opacity-50"
>
	<span
		class="relative flex h-12 items-center justify-center gap-4 transition-[gap] duration-500 ease-[var(--ease-spring)] group-hover:gap-1"
		aria-hidden="true"
	>
		{#each recipe.sideLetters as sideLetters (sideLetters.join())}
			<span class="flex flex-col gap-0.5">
				{#each sideLetters as fileLetter (fileLetter)}
					<span
						class="rounded-control flex w-9 items-center justify-center text-sm font-extrabold text-gray-900 {letterHeightClass(
							sideLetters
						)} {fileLetterColor(fileLetter)}"
					>
						{fileLetter}
					</span>
				{/each}
			</span>
		{/each}
		<span
			class="rounded-control absolute -right-12 flex h-9 w-9 scale-0 items-center justify-center bg-green-500 text-gray-900 transition-transform delay-150 duration-300 ease-[var(--ease-spring)] group-hover:scale-100"
		>
			✓
		</span>
	</span>

	<strong class="mt-3 text-base text-balance text-white">{recipe.recipeTitle}</strong>
	<span class="mt-1.5 flex-1 text-sm text-balance text-gray-300">{recipe.whatToBring}.</span>
	<span class="mt-3 text-sm font-bold text-green-400">
		See it work
		<span class="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
	</span>
</button>
