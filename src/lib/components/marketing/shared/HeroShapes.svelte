<script lang="ts">
	type HeroShapesProps = {
		/** One fill for each shape wanted, up to four. A shape in the page's own colour would vanish. */
		fillClasses: string[];
	};
	type Shape = {
		positionClass: string;
		/** How strongly the shape follows the pointer, in pixels. Bigger looks closer. */
		depthInPixels: number;
		bobDurationInSeconds: number;
	};

	let { fillClasses }: HeroShapesProps = $props();

	/** Loose halves of the logo, drifting about until something pairs them. */
	const SHAPES: Shape[] = [
		{
			positionClass: '-left-16 bottom-4 w-20 xl:bottom-auto xl:left-[3%] xl:top-28 xl:w-52',
			depthInPixels: 38,
			bobDurationInSeconds: 7
		},
		{
			positionClass:
				'-right-16 bottom-4 w-20 rotate-180 xl:bottom-auto xl:right-[4%] xl:top-36 xl:w-44',
			depthInPixels: -30,
			bobDurationInSeconds: 8.5
		},
		{
			positionClass: 'bottom-[14%] left-[7%] hidden w-36 rotate-90 xl:block',
			depthInPixels: -52,
			bobDurationInSeconds: 6
		},
		{
			positionClass: 'bottom-[20%] right-[6%] hidden w-48 -rotate-90 xl:block',
			depthInPixels: 60,
			bobDurationInSeconds: 9
		}
	];
</script>

<div class="absolute inset-0 overflow-hidden" aria-hidden="true">
	{#each SHAPES.slice(0, fillClasses.length) as shape, shapePosition (shapePosition)}
		<svg
			viewBox="0 0 24 40"
			class="absolute overflow-visible {fillClasses[shapePosition]} {shape.positionClass}"
			style="translate: calc(var(--pointer-x, 0) * {shape.depthInPixels}px)
				calc(var(--pointer-y, 0) * {shape.depthInPixels}px)"
		>
			<g class="entrance" style="--entrance-delay: {shapePosition * 0.12}s">
				<path
					class="drift"
					style="--bob-duration: {shape.bobDurationInSeconds}s"
					d="M23 1.24A19 19 0 0 0 23 38.76V27H15V13H23Z"
				/>
			</g>
		</svg>
	{/each}
</div>

<style>
	svg {
		transition: translate 0.9s var(--ease-smooth);
	}
	.entrance,
	.drift {
		transform-box: fill-box;
		transform-origin: center;
	}
	.entrance {
		animation: burst-in 1.1s var(--ease-spring) var(--entrance-delay) backwards;
	}
	.drift {
		animation: drift var(--bob-duration) ease-in-out infinite alternate;
	}
	@keyframes burst-in {
		from {
			transform: scale(0) rotate(-140deg);
		}
	}
	@keyframes drift {
		from {
			transform: translateY(-5%) rotate(-12deg);
		}
		to {
			transform: translateY(5%) rotate(16deg);
		}
	}
</style>
