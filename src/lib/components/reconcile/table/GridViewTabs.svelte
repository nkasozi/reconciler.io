<script lang="ts">
	import type { GridViewChoice } from './resultTableStyles';

	type GridViewTabsProps = {
		viewChoices: GridViewChoice[];
		chosenChoiceKey: string;
		onChoiceMade: (choiceKey: string) => boolean;
	};

	let { viewChoices, chosenChoiceKey, onChoiceMade }: GridViewTabsProps = $props();
</script>

<div
	class="flex max-w-full gap-1.5 overflow-x-auto pb-1"
	role="tablist"
	aria-label="Which rows to show"
>
	{#each viewChoices as { choiceKey, choiceLabel } (choiceKey)}
		{@const isChosen = choiceKey === chosenChoiceKey}
		<button
			type="button"
			role="tab"
			aria-selected={isChosen}
			onclick={() => onChoiceMade(choiceKey)}
			class="rounded-control shrink-0 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-95 {isChosen
				? 'bg-blue-500 text-gray-900 shadow-md'
				: 'bg-gray-800 text-gray-300 hover:bg-gray-700'}"
		>
			{choiceLabel}
		</button>
	{/each}
</div>
