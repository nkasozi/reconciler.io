<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { formatAmountForDisplay } from '$lib/engine/amountParser';
	import { isMotionReduced } from './motion';

	type AnimatedNumberProps = {
		targetValue: number;
		displayStyle?: 'count' | 'amount';
	};

	const COUNTING_DURATION_IN_MILLISECONDS = 900;

	let { targetValue, displayStyle = 'count' }: AnimatedNumberProps = $props();

	const animatedValue = new Tween(0, {
		duration: COUNTING_DURATION_IN_MILLISECONDS,
		easing: cubicOut
	});

	$effect(() => {
		const nextValue = targetValue;
		const duration = isMotionReduced() ? 0 : COUNTING_DURATION_IN_MILLISECONDS;

		// Several changes in one go, such as a re-run, start a single count.
		const startTimer = setTimeout(() => animatedValue.set(nextValue, { duration }), 0);
		return () => clearTimeout(startTimer);
	});

	let displayedText = $derived(
		displayStyle === 'amount'
			? formatAmountForDisplay(roundToCents(animatedValue.current))
			: Math.round(animatedValue.current).toLocaleString()
	);

	function roundToCents(amount: number): number {
		return Math.round(amount * 100) / 100;
	}
</script>

<span class="tabular-nums">{displayedText}</span>
