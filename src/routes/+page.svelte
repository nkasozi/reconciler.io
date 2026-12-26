<script lang="ts">
	import ClosingCall from '$lib/components/marketing/shared/ClosingCall.svelte';
	import HomeExamples from '$lib/components/marketing/home/HomeExamples.svelte';
	import HomeHero from '$lib/components/marketing/home/HomeHero.svelte';
	import HomeProblem from '$lib/components/marketing/home/HomeProblem.svelte';
	import HomeSteps from '$lib/components/marketing/home/HomeSteps.svelte';
	import RunningBands from '$lib/components/marketing/home/RunningBands.svelte';
	import WaitlistModal from '$lib/components/WaitlistModal.svelte';

	let isWaitlistOpen = $state(false);

	function openWaitlist(): void {
		isWaitlistOpen = true;
	}
</script>

<svelte:head>
	<title>Reconciler · Find exactly what doesn't add up</title>
	<meta
		name="description"
		content="Compare your books with your bank, sales with payments, or stock with the shelf. See every row that disagrees, and why. Free, and nothing leaves your device."
	/>
</svelte:head>

<main>
	<HomeHero onWaitlistRequested={openWaitlist} />
	<RunningBands />
	<HomeProblem />
	<HomeSteps />
	<HomeExamples />
	<ClosingCall
		title="Got two files that should agree?"
		description="Find out in a few seconds. There is nothing to install and nothing to upload."
	/>
</main>

<WaitlistModal bind:isOpen={isWaitlistOpen} />
