<script lang="ts">
	import BrandMark from './BrandMark.svelte';

	type BrandLogoProps = { isCompact?: boolean };

	let { isCompact = false }: BrandLogoProps = $props();
	let markSizeClass = $derived(isCompact ? 'h-10 w-10' : 'h-14 w-14');
	let wordmarkSizeClass = $derived(isCompact ? 'text-[1.6rem]' : 'text-4xl');
</script>

<span class="brand-logo flex items-center gap-2.5" role="img" aria-label="Reconciler.io">
	<span class="mark flex"><BrandMark sizeClass={markSizeClass} /></span>
	<span
		class="{wordmarkSizeClass} font-display leading-none font-extrabold tracking-[-0.02em] text-white"
		aria-hidden="true"
	>
		Reconciler<span class="text-brand-orange">.</span><span class="text-brand-mint">io</span>
	</span>
</span>

<style>
	.mark {
		animation: click-together 0.9s var(--ease-spring);
	}
	.brand-logo:hover .mark {
		animation: pull-and-click 0.8s var(--ease-smooth);
	}
	@keyframes click-together {
		from {
			--spread: 0.5;
		}
	}
	@keyframes pull-and-click {
		45% {
			--spread: 0.4;
		}
		80% {
			--spread: -0.06;
		}
	}
</style>
