<script lang="ts">
	import { onMount } from 'svelte';
	import PricingUpgradeNotice from '$lib/components/marketing/pricing/PricingUpgradeNotice.svelte';
	import PricingHeroWithBillingToggle from '$lib/components/marketing/pricing/PricingHeroWithBillingToggle.svelte';
	import PricingFreePlanCard from '$lib/components/marketing/pricing/PricingFreePlanCard.svelte';
	import PricingProPlanCard from '$lib/components/marketing/pricing/PricingProPlanCard.svelte';
	import PricingEnterprisePlanCard from '$lib/components/marketing/pricing/PricingEnterprisePlanCard.svelte';
	import PricingReconciliationSolutionsSection from '$lib/components/marketing/pricing/PricingReconciliationSolutionsSection.svelte';
	import PricingFeatureComparisonSection from '$lib/components/marketing/pricing/PricingFeatureComparisonSection.svelte';
	import PricingFrequentlyAskedQuestionsSection from '$lib/components/marketing/pricing/PricingFrequentlyAskedQuestionsSection.svelte';
	import PricingCallToActionSection from '$lib/components/marketing/pricing/PricingCallToActionSection.svelte';

	const UPGRADE_REASON_KEY = 'upgrade_reason';
	const HIGHLIGHT_DURATION_IN_MILLISECONDS = 3000;
	const MONTHS_PAID_FOR_IN_A_YEAR = 10;
	const PRO_TRIAL_EMAIL = 'mailto:nkasozi@gmail.com?subject=Reconciler%20Pro%20Trial%20Request';
	const SALES_EMAIL = 'mailto:nkasozi@gmail.com?subject=Reconciler%20Enterprise%20Inquiry';

	let isAnnual = $state(false);
	let isHoveredPro = $state(false);
	let isHoveredEnterprise = $state(false);
	let upgradeNotice = $state<string | null>(null);

	onMount(() => {
		const highlightTimer = showUpgradeNotice();

		return () => {
			clearTimeout(highlightTimer);
			sessionStorage.removeItem(UPGRADE_REASON_KEY);
		};
	});

	/** Someone sent here by a limit sees why, with the Pro plan briefly highlighted. */
	function showUpgradeNotice(): ReturnType<typeof setTimeout> | undefined {
		upgradeNotice = sessionStorage.getItem(UPGRADE_REASON_KEY);
		if (!upgradeNotice) return undefined;

		isHoveredPro = true;
		return setTimeout(() => {
			isHoveredPro = false;
		}, HIGHLIGHT_DURATION_IN_MILLISECONDS);
	}

	function switchBilling(): void {
		isAnnual = !isAnnual;
	}

	function getPrice(monthlyPrice: number): string {
		return isAnnual ? `$${monthlyPrice * MONTHS_PAID_FOR_IN_A_YEAR}` : `$${monthlyPrice}`;
	}

	function getPeriod(): string {
		return isAnnual ? '/year' : '/month';
	}

	function contactEmail(): void {
		window.location.href = PRO_TRIAL_EMAIL;
	}

	function contactSales(): void {
		window.location.href = SALES_EMAIL;
	}
</script>

<svelte:head>
	<title>Pricing | Reconcile - Data Reconciliation Made Simple</title>
	<meta
		name="description"
		content="Simple, transparent pricing for all your data reconciliation needs."
	/>
</svelte:head>

<div class="bg-blue-50 py-16 dark:bg-gray-900">
	<div class="container mx-auto px-4">
		{#if upgradeNotice}
			<PricingUpgradeNotice upgradeNoticeMessage={upgradeNotice} />
		{/if}

		<PricingHeroWithBillingToggle
			isAnnualBillingSelected={isAnnual}
			onToggleBillingPeriod={switchBilling}
		/>

		<div class="mx-auto mb-16 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
			<PricingFreePlanCard />
			<PricingProPlanCard
				bind:isProPlanHighlighted={isHoveredPro}
				displayedProPlanPrice={getPrice(3)}
				displayedBillingPeriodSuffix={getPeriod()}
				onRequestProPlanTrial={contactEmail}
			/>
			<PricingEnterprisePlanCard
				bind:isEnterprisePlanHighlighted={isHoveredEnterprise}
				displayedEnterprisePlanPrice={getPrice(10)}
				displayedBillingPeriodSuffix={getPeriod()}
				onContactSales={contactSales}
			/>
		</div>

		<PricingReconciliationSolutionsSection />
		<PricingFeatureComparisonSection />
		<PricingFrequentlyAskedQuestionsSection />
		<PricingCallToActionSection onContactSales={contactSales} />
	</div>
</div>
