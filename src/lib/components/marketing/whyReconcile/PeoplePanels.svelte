<script lang="ts">
	import { SAMPLE_RECIPES } from '$lib/engine/sampleRecipes';
	import { WHILE_PINNED } from '../../motion/scrollMeasurement';
	import { scrollProgress } from '../../motion/scrollProgress';
	import { buildExampleUrl } from '../../reconcile/navigation/appLocation';

	const COLOR_CLASSES = ['bg-brand-cyan', 'bg-brand-mint', 'bg-brand-lilac', 'bg-brand-coral'];
	const LAST_PANEL_POSITION = SAMPLE_RECIPES.length - 1;

	let sectionElement: HTMLElement | undefined = $state();

	/** The panels move sideways with the scroll, so reaching one by keyboard means scrolling to it. */
	function bringPanelIntoView(panelPosition: number): void {
		if (!sectionElement) return;

		const sectionTop = sectionElement.getBoundingClientRect().top + window.scrollY;
		const pinnedDistance = sectionElement.offsetHeight - window.innerHeight;
		window.scrollTo({ top: sectionTop + (pinnedDistance * panelPosition) / LAST_PANEL_POSITION });
	}
</script>

<section
	bind:this={sectionElement}
	class="people relative h-[420vh]"
	aria-label="Who it is for"
	style="--last-panel: {LAST_PANEL_POSITION}"
	use:scrollProgress={WHILE_PINNED}
>
	<div class="window sticky top-0 h-svh overflow-clip">
		<ul class="track flex h-full">
			{#each SAMPLE_RECIPES as recipe, panelPosition (recipe.recipeId)}
				<li
					class="panel text-brand-ink flex h-full w-screen shrink-0 flex-col items-center justify-center px-4 pt-20 text-center sm:px-6 {COLOR_CLASSES[
						panelPosition
					]}"
					style="--panel-position: {panelPosition}"
				>
					<p class="text-lg font-extrabold sm:text-2xl">{recipe.recipeTitle}</p>
					<h2
						class="slower mt-4 max-w-5xl text-[3.25rem] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance sm:text-8xl lg:text-9xl"
					>
						{recipe.whoItIsFor}
					</h2>
					<p class="mt-8 max-w-md text-lg font-semibold text-balance sm:text-xl">
						Bring {recipe.whatToBring.charAt(0).toLowerCase() + recipe.whatToBring.slice(1)}.
					</p>
					<a
						href={buildExampleUrl(recipe.recipeId)}
						class="rounded-control bg-brand-ink mt-8 flex h-14 items-center px-8 text-lg font-extrabold text-white transition-transform duration-300 ease-[var(--ease-spring)] hover:scale-110 active:scale-95"
						onfocus={() => bringPanelIntoView(panelPosition)}
					>
						Open the example
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.people {
		/* Which panel is in the middle of the screen, counting in fractions between two of them. */
		--current-panel: calc(var(--progress, 0) * var(--last-panel));
	}
	.track {
		transform: translateX(calc(var(--current-panel) * -100vw));
	}
	/* The names travel further than their panels, which gives the slide some depth. */
	.slower {
		transform: translateX(calc((var(--panel-position) - var(--current-panel)) * 38vw))
			rotate(calc((var(--panel-position) - var(--current-panel)) * 7deg));
	}
	/* Without the sideways slide the panels are simply stacked, one screen each. */
	@media (prefers-reduced-motion: reduce) {
		.people,
		.window {
			position: static;
			height: auto;
		}
		.track {
			flex-direction: column;
			height: auto;
			transform: none;
		}
		.panel {
			height: 100svh;
		}
		.slower {
			transform: none;
		}
	}
</style>
