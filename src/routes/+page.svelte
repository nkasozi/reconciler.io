<script lang="ts">
	import HomeClosing from '$lib/components/marketing/home/HomeClosing.svelte';
	import HomeExamples from '$lib/components/marketing/home/HomeExamples.svelte';
	import HomeHero from '$lib/components/marketing/home/HomeHero.svelte';
	import HomeSteps from '$lib/components/marketing/home/HomeSteps.svelte';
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
	<HomeSteps />
	<HomeExamples />
	<HomeClosing />
</main>

<WaitlistModal bind:isOpen={isWaitlistOpen} />
