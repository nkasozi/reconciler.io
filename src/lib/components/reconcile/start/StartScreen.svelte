<script lang="ts">
	import { SAMPLE_RECIPES, type SampleRecipe } from '$lib/engine/sampleRecipes';
	import type { SavedReconciliation } from '../../../ports/reconciliationRepository';
	import ImportHelp from '../ImportHelp.svelte';
	import { popIn, riseIn, staggerDelay } from '../motion';
	import type { WorkflowFile } from '../workflow/workflowModel';
	import DropArea from './DropArea.svelte';
	import RecentReconciliations from './RecentReconciliations.svelte';
	import RecipeCard from './RecipeCard.svelte';

	type StartScreenProps = {
		firstFile: WorkflowFile | null;
		busyMessage: string;
		isCarryingFiles: boolean;
		openWorkTitle: string | null;
		savedReconciliations: SavedReconciliation[];
		onChooseFilesRequested: () => boolean;
		onFirstFileRemoved: () => boolean;
		onRecipeChosen: (recipe: SampleRecipe) => boolean;
		onContinueRequested: () => boolean;
		onSavedOpened: (reconciliationId: string) => boolean;
		onSavedRenamed: (reconciliationId: string, newTitle: string) => boolean;
		onSavedDeleted: (reconciliationId: string) => boolean;
	};

	let {
		firstFile,
		busyMessage,
		isCarryingFiles,
		openWorkTitle,
		savedReconciliations,
		onChooseFilesRequested,
		onFirstFileRemoved,
		onRecipeChosen,
		onContinueRequested,
		onSavedOpened,
		onSavedRenamed,
		onSavedDeleted
	}: StartScreenProps = $props();

	let isBusy = $derived(busyMessage !== '');
</script>

<header class="mx-auto mb-6 max-w-3xl text-center">
	<h1 class="text-3xl leading-tight font-extrabold text-balance text-white sm:text-5xl" in:riseIn>
		Drop your files. See what doesn't add up.
	</h1>
	<p class="mx-auto mt-3 max-w-xl text-balance text-gray-300 sm:text-lg" in:riseIn={{ delay: 80 }}>
		Bank statements, ledgers, sales reports, stock counts, invoices. We line them up and show you
		every row that disagrees, and why.
	</p>
</header>

<div class="relative mx-auto max-w-3xl" in:riseIn={{ delay: 140 }}>
	<DropArea
		{firstFile}
		{busyMessage}
		{isCarryingFiles}
		{onChooseFilesRequested}
		{onFirstFileRemoved}
	/>
	<p class="mt-2 text-center text-sm text-gray-400">
		Everything stays on this device. Nothing is uploaded.
	</p>
</div>

{#if openWorkTitle}
	<div
		class="rounded-card mx-auto mt-5 flex max-w-3xl flex-wrap items-center justify-between gap-3 bg-blue-500 p-3 pl-4 text-gray-900"
		in:popIn
	>
		<p class="text-sm"><strong>{openWorkTitle}</strong> is still open.</p>
		<button
			type="button"
			class="rounded-control bg-white px-4 py-1.5 text-sm font-bold text-gray-900 transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
			onclick={onContinueRequested}
		>
			Go back to it
		</button>
	</div>
{/if}

{#if savedReconciliations.length > 0}
	<RecentReconciliations {savedReconciliations} {onSavedOpened} {onSavedRenamed} {onSavedDeleted} />
{/if}

<section class="mt-10">
	<h2 class="mb-4 text-center text-lg font-bold text-white">Try it on an example</h2>
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
		{#each SAMPLE_RECIPES as recipe, recipePosition (recipe.recipeId)}
			<div in:riseIn={{ delay: staggerDelay(recipePosition, 220) }}>
				<RecipeCard {recipe} isDisabled={isBusy} {onRecipeChosen} />
			</div>
		{/each}
	</div>
</section>

<div class="mx-auto mt-10 max-w-3xl"><ImportHelp /></div>
