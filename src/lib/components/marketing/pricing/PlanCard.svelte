<script lang="ts">
	import { describePrice, type Plan } from './plans';

	type PlanCardProps = { plan: Plan; isBilledYearly: boolean; isHighlighted: boolean };

	let { plan, isBilledYearly, isHighlighted }: PlanCardProps = $props();
	let price = $derived(describePrice(plan, isBilledYearly));
</script>

<div
	class="rounded-card text-brand-ink flex h-full flex-col items-center p-7 text-center transition-transform duration-500 ease-[var(--ease-spring)] hover:-translate-y-3 hover:-rotate-1 {plan.colorClass}"
	class:is-highlighted={isHighlighted}
>
	<h2 class="text-4xl font-extrabold">{plan.name}</h2>
	<p class="font-display mt-4 leading-none font-extrabold">
		<span class="block h-24 overflow-hidden text-8xl leading-24">
			{#key price.amount}<span class="roll-in block">{price.amount}</span>{/key}
		</span>
		<span class="mt-2 block text-xl">{price.period}</span>
	</p>
	<p class="mt-4 font-semibold text-balance">{plan.summary}</p>
	<ul class="mt-6 flex-1 space-y-2.5 font-medium">
		{#each plan.includes as included (included)}
			<li class="text-balance">{included}</li>
		{/each}
		{#if plan.comingSoon.length > 0}
			<li class="pt-4">
				<h3 class="rounded-control mx-auto w-fit bg-white px-3 py-1 font-extrabold">Coming soon</h3>
				<ul class="mt-3 space-y-2.5">
					{#each plan.comingSoon as plannedFeature (plannedFeature)}
						<li class="text-balance">{plannedFeature}</li>
					{/each}
				</ul>
			</li>
		{/if}
	</ul>
	<a
		href={plan.actionHref}
		class="rounded-control bg-brand-ink mt-8 flex h-14 w-full items-center justify-center text-lg font-extrabold text-white transition-transform duration-300 ease-[var(--ease-spring)] hover:scale-105 active:scale-95"
	>
		{plan.actionLabel}
	</a>
</div>

<style>
	.roll-in {
		animation: roll-in 0.5s var(--ease-spring);
	}
	.is-highlighted {
		animation: call-out 1s var(--ease-spring) 3;
	}
	@keyframes roll-in {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes call-out {
		50% {
			transform: scale(1.05) rotate(1.5deg);
		}
	}
</style>
