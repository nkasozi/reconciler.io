<script lang="ts">
	import { trackPointer } from '../../motion/pointerTracking';
	import HeroShapes from '../shared/HeroShapes.svelte';
	import SpringHeadline from '../shared/SpringHeadline.svelte';
	import LiveFeed from './LiveFeed.svelte';

	type HomeHeroProps = { onWaitlistRequested: () => void };

	let { onWaitlistRequested }: HomeHeroProps = $props();

	const HEADLINE_WORDS = ['Find', 'exactly', 'what', "doesn't", 'add', 'up'];
	const SHAPE_FILL_CLASSES = [
		'fill-brand-coral',
		'fill-brand-cyan',
		'fill-brand-mint',
		'fill-brand-orange'
	];
</script>

<!-- Pulled up so the violet runs behind the navigation bar. -->
<section
	class="bg-brand-violet relative -mt-[5.5rem] px-4 pt-32 pb-24 text-center text-white sm:px-6 sm:pt-40 sm:pb-32"
	use:trackPointer
>
	<HeroShapes fillClasses={SHAPE_FILL_CLASSES} />

	<div class="relative">
		<SpringHeadline words={HEADLINE_WORDS} crookedWord="doesn't" />
		<p class="mx-auto mt-6 max-w-xl text-lg text-balance text-white sm:text-xl">
			Drop in your books and your bank statement, or any files that should agree. Reconciler pairs
			every row and tells you which ones don't, and why.
		</p>

		<div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
			<a
				href="/reconcile"
				class="rounded-control bg-brand-orange text-brand-ink hover:bg-brand-mint flex h-14 w-full items-center justify-center px-8 text-lg font-extrabold transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:scale-105 active:scale-95 sm:w-56"
			>
				Reconcile files
			</a>
			<button
				type="button"
				class="rounded-control text-brand-violet h-14 w-full bg-white px-8 text-lg font-extrabold transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-1 hover:scale-105 active:scale-95 sm:w-56"
				onclick={onWaitlistRequested}
			>
				Join the waitlist
			</button>
		</div>
		<p class="mt-4 text-sm text-white">Free to use. Your files never leave your device.</p>

		<div class="mt-14"><LiveFeed /></div>
	</div>
</section>
