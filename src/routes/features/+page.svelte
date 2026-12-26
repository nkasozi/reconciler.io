<script lang="ts">
	import FeaturePanels from '$lib/components/marketing/features/FeaturePanels.svelte';
	import KnownSystems from '$lib/components/marketing/features/KnownSystems.svelte';
	import SmallThings from '$lib/components/marketing/features/SmallThings.svelte';
	import ClosingCall from '$lib/components/marketing/shared/ClosingCall.svelte';
	import PageHero from '$lib/components/marketing/shared/PageHero.svelte';
</script>

<svelte:head>
	<title>Features · Reconciler</title>
	<meta
		name="description"
		content="Reads spreadsheets, PDFs, bank downloads and photos, links the columns by itself, and explains every row that disagrees."
	/>
</svelte:head>

<main>
	<PageHero
		words={['Made', 'for', 'messy', 'files']}
		crookedWord="messy"
		crookedClass="bg-brand-violet text-white"
		description="Real files are never tidy. Reconciler reads them anyway, lines them up, and shows you what is wrong."
		colorClass="bg-brand-lilac"
		shapeFillClasses={['fill-brand-orange', 'fill-brand-coral']}
	/>
	<FeaturePanels />
	<KnownSystems />
	<SmallThings />
	<ClosingCall
		title="Try it on your worst file"
		description="The messier the better. Nothing leaves your device."
		secondLink={{ href: '/pricing', label: 'See pricing' }}
	/>
</main>
