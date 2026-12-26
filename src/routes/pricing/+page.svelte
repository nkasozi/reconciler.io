<script lang="ts">
	import { onMount } from 'svelte';
	import BillingSwitch from '$lib/components/marketing/pricing/BillingSwitch.svelte';
	import PlanCard from '$lib/components/marketing/pricing/PlanCard.svelte';
	import PlanComparison from '$lib/components/marketing/pricing/PlanComparison.svelte';
	import { PLANS, SALES_EMAIL } from '$lib/components/marketing/pricing/plans';
	import { PRICING_QUESTIONS } from '$lib/components/marketing/pricing/pricingQuestions';
	import ClosingCall from '$lib/components/marketing/shared/ClosingCall.svelte';
	import DealtCard from '$lib/components/marketing/shared/DealtCard.svelte';
	import PageHero from '$lib/components/marketing/shared/PageHero.svelte';
	import QuestionList from '$lib/components/marketing/shared/QuestionList.svelte';

	const UPGRADE_REASON_KEY = 'upgrade_reason';

	let isBilledYearly = $state(false);
	let upgradeReason = $state<string | null>(null);

	/** Someone sent here by a limit sees why, with the Pro plan called out. */
	onMount(() => {
		upgradeReason = sessionStorage.getItem(UPGRADE_REASON_KEY);
		return () => sessionStorage.removeItem(UPGRADE_REASON_KEY);
	});

	function switchBilling(isYearly: boolean): void {
		isBilledYearly = isYearly;
	}
</script>

<svelte:head>
	<title>Pricing · Reconciler</title>
	<meta name="description" content="Start free. Pay a little when you need more." />
</svelte:head>

<main>
	<PageHero
		words={['Prices', 'that', 'add', 'up']}
		crookedWord="add"
		crookedClass="bg-brand-violet text-white"
		description="Choose the plan that works best for your reconciliation needs."
		colorClass="bg-brand-mint"
		shapeFillClasses={['fill-brand-coral', 'fill-brand-orange']}
	>
		{#if upgradeReason}
			<p
				class="rounded-control mx-auto mt-6 max-w-lg bg-white px-5 py-3 font-bold text-balance"
				role="status"
			>
				{upgradeReason}
			</p>
		{/if}
		<BillingSwitch {isBilledYearly} onSwitched={switchBilling} />
	</PageHero>

	<section class="bg-brand-ink overflow-hidden px-4 pt-20 pb-28 sm:px-6 sm:pb-36">
		<ul class="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
			{#each PLANS as plan, cardPosition (plan.name)}
				<DealtCard {cardPosition} cardCount={PLANS.length}>
					<PlanCard
						{plan}
						{isBilledYearly}
						isHighlighted={upgradeReason !== null && plan.name === 'Pro'}
					/>
				</DealtCard>
			{/each}
		</ul>
	</section>

	<PlanComparison />
	<QuestionList questions={PRICING_QUESTIONS} />
	<ClosingCall
		title="Start with the free one"
		description="No card and no account. Drop in two files and see."
		secondLink={{ href: SALES_EMAIL, label: 'Contact sales' }}
	/>
</main>
