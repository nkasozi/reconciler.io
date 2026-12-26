<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import DecorativeBackgroundCircles from '$lib/components/layout/DecorativeBackgroundCircles.svelte';
	import SiteNavigation from '$lib/components/layout/SiteNavigation.svelte';
	import WaitlistModal from '$lib/components/WaitlistModal.svelte';

	type LayoutProps = { children: Snippet };

	let { children }: LayoutProps = $props();
	let isWaitlistOpen = $state(false);

	injectAnalytics();

	function openWaitlist(): boolean {
		isWaitlistOpen = true;
		return true;
	}
</script>

<div class="relative min-h-screen bg-gray-900 text-white">
	<SiteNavigation onWaitlistRequested={openWaitlist} />
	{@render children()}
	<DecorativeBackgroundCircles />
</div>

<WaitlistModal bind:isOpen={isWaitlistOpen} />
