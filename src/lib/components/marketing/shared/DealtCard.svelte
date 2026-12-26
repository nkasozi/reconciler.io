<script lang="ts">
	import type { Snippet } from 'svelte';
	import { scrollProgress } from '../../motion/scrollProgress';

	type DealtCardProps = { cardPosition: number; cardCount: number; children: Snippet };

	let { cardPosition, cardCount, children }: DealtCardProps = $props();

	const WHILE_ARRIVING = {
		startsWhenTopReaches: 1,
		endsWhenBottomReaches: 0.95
	};

	// The middle of the row is 0, so cards on either side fan out in opposite directions.
	let fanOffset = $derived(cardPosition - (cardCount - 1) / 2);
</script>

<!-- The list item stays still, so moving the card does not change what is measured. -->
<li use:scrollProgress={WHILE_ARRIVING}>
	<div class="dealt h-full" style="--fan-offset: {fanOffset}">
		{@render children()}
	</div>
</li>

<style>
	/* Cards start as one pile below the row and are dealt out to their places. */
	.dealt {
		--undealt: calc(1 - var(--progress, 1));
		transform: translate(
				calc(var(--fan-offset) * var(--undealt) * -45%),
				calc(var(--undealt) * 9rem)
			)
			rotate(calc(var(--fan-offset) * var(--undealt) * 14deg));
	}
</style>
