<script lang="ts">
	import type { Snippet } from 'svelte';
	import { trackPointer } from '../../motion/pointerTracking';
	import HeroShapes from './HeroShapes.svelte';
	import SpringHeadline from './SpringHeadline.svelte';

	type PageHeroProps = {
		words: string[];
		crookedWord: string;
		crookedClass: string;
		description: string;
		colorClass: string;
		shapeFillClasses: string[];
		children?: Snippet;
	};

	let {
		words,
		crookedWord,
		crookedClass,
		description,
		colorClass,
		shapeFillClasses,
		children
	}: PageHeroProps = $props();
</script>

<!-- Pulled up so the colour runs behind the navigation bar. -->
<section
	class="text-brand-ink relative -mt-[5.5rem] flex min-h-[80svh] flex-col items-center justify-center px-4 pt-32 pb-40 text-center sm:px-6 {colorClass}"
	use:trackPointer
>
	<HeroShapes fillClasses={shapeFillClasses} />
	<div class="relative max-w-3xl">
		<SpringHeadline {words} {crookedWord} {crookedClass} />
		<p class="mx-auto mt-6 max-w-xl text-lg font-semibold text-balance sm:text-xl">
			{description}
		</p>
		{@render children?.()}
	</div>
</section>
