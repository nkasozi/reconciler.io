<script lang="ts">
	import AnimatedNumber from '../AnimatedNumber.svelte';

	type ScoreRingProps = {
		matchedPercent: number;
		isRunning: boolean;
	};

	const RING_RADIUS = 34;
	const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

	let { matchedPercent, isRunning }: ScoreRingProps = $props();

	let hiddenRingLength = $derived(RING_LENGTH * (1 - matchedPercent / 100));
</script>

<div class="relative h-20 w-20 shrink-0" role="img" aria-label="{matchedPercent}% matched exactly">
	<svg
		viewBox="0 0 80 80"
		class="h-full w-full -rotate-90 {isRunning ? 'animate-pulse' : ''}"
		aria-hidden="true"
	>
		<circle cx="40" cy="40" r={RING_RADIUS} fill="none" stroke-width="8" class="stroke-gray-700" />
		<circle
			cx="40"
			cy="40"
			r={RING_RADIUS}
			fill="none"
			stroke-width="8"
			stroke-linecap="round"
			class="stroke-green-500 transition-[stroke-dashoffset] duration-700 ease-[var(--ease-spring)]"
			stroke-dasharray={RING_LENGTH}
			stroke-dashoffset={hiddenRingLength}
		/>
	</svg>
	<span class="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-white">
		<AnimatedNumber targetValue={matchedPercent} />%
	</span>
</div>
