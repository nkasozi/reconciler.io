<script lang="ts">
	import { scrollProgress } from '../../motion/scrollProgress';
	import { COMPARISON_ROWS } from './planComparison';
	import { PLANS } from './plans';

	const WHILE_FILLING_IN = {
		startsWhenTopReaches: 0.85,
		endsWhenBottomReaches: 0.9
	};
</script>

{#snippet planValue(value: string | boolean, colorClass: string)}
	{#if typeof value === 'string'}
		<span class="text-sm font-extrabold sm:text-lg">{value}</span>
	{:else if value}
		<span
			class="rounded-control text-brand-ink inline-flex h-8 w-8 items-center justify-center font-extrabold {colorClass}"
		>
			<span aria-hidden="true">✓</span><span class="sr-only">Yes</span>
		</span>
	{:else}
		<span class="text-brand-lilac" aria-hidden="true">–</span><span class="sr-only">No</span>
	{/if}
{/snippet}

<section class="bg-brand-violet overflow-hidden px-4 py-28 text-center text-white sm:px-6 sm:py-36">
	<h2 class="text-5xl leading-none font-extrabold tracking-[-0.03em] sm:text-7xl">Side by side</h2>
	<table
		class="mx-auto mt-12 w-full max-w-4xl table-fixed"
		style="--row-count: {COMPARISON_ROWS.length}"
		use:scrollProgress={WHILE_FILLING_IN}
	>
		<thead>
			<tr class="font-display text-sm font-extrabold sm:text-2xl">
				<th class="w-[34%] pb-4"><span class="sr-only">Feature</span></th>
				{#each PLANS as plan (plan.name)}<th class="pb-4">{plan.name}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each COMPARISON_ROWS as row, rowPosition (row.feature)}
				<tr class="row bg-brand-ink" style="--row-position: {rowPosition}">
					<th
						class="rounded-l-card border-brand-violet border-y-4 px-2 py-3.5 text-xs font-bold text-balance sm:px-5 sm:text-base"
						scope="row"
					>
						{row.feature}
					</th>
					{#each PLANS as plan (plan.name)}
						<td class="border-brand-violet last:rounded-r-card border-y-4 px-0.5 py-3.5">
							{@render planValue(row.valueByPlan[plan.name], plan.colorClass)}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<style>
	/* Rows slide in from alternate sides, one after the other. */
	.row {
		--arrived: clamp(0, (var(--progress, 1) * (var(--row-count) + 3) - var(--row-position)) / 3, 1);
		opacity: var(--arrived);
		transform: translateX(calc((1 - var(--arrived)) * 45%));
	}
	.row:nth-child(even) {
		transform: translateX(calc((1 - var(--arrived)) * -45%));
	}
</style>
