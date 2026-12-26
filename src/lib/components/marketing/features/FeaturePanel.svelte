<script lang="ts">
	import type { Snippet } from 'svelte';
	import { scrollProgress } from '../../motion/scrollProgress';
	import { WHILE_PINNED } from '../../motion/scrollMeasurement';

	type FeaturePanelProps = {
		title: string;
		description: string;
		colorClass: string;
		demo: Snippet;
	};

	let { title, description, colorClass, demo }: FeaturePanelProps = $props();
</script>

<!-- Each panel sticks while the next one slides over it, like files being stacked on a desk. -->
<li class="panel h-[135svh]" use:scrollProgress={WHILE_PINNED}>
	<div class="sticky top-0 h-svh overflow-hidden">
		<div
			class="face text-brand-ink flex h-full flex-col items-center justify-center gap-8 px-4 pt-24 pb-8 text-center sm:gap-12 sm:px-6 {colorClass}"
		>
			<div>
				<h2
					class="mx-auto max-w-4xl text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] text-balance sm:text-7xl"
				>
					{title}
				</h2>
				<p class="mx-auto mt-4 max-w-xl font-semibold text-balance sm:text-xl">{description}</p>
			</div>
			<div class="demo flex h-64 w-full max-w-2xl items-center justify-center" aria-hidden="true">
				{@render demo()}
			</div>
		</div>
	</div>
</li>

<style>
	.panel + :global(.panel) {
		margin-top: -35svh;
	}
	.demo {
		transform: scale(calc(0.75 + 0.25 * min(1, var(--progress, 1) * 3 + 0.4)));
	}
</style>
