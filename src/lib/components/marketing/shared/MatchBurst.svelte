<script lang="ts">
	const PIECE_COUNT = 22;
	const COLOR_CLASSES = ['bg-brand-coral', 'bg-brand-orange', 'bg-brand-cyan', 'bg-brand-mint'];
	const PIECES = Array.from({ length: PIECE_COUNT }, (_, piecePosition) => ({
		piecePosition,
		colorClass: COLOR_CLASSES[piecePosition % COLOR_CLASSES.length],
		directionInDegrees: (360 / PIECE_COUNT) * piecePosition,
		// Three rings, so the pieces do not travel as one circle.
		distanceInRem: 15 + (piecePosition % 3) * 6
	}));
</script>

<span class="absolute top-1/2 left-1/2" aria-hidden="true">
	{#each PIECES as piece (piece.piecePosition)}
		<span
			class="piece rounded-control absolute h-3 w-7 {piece.colorClass}"
			style="--direction: {piece.directionInDegrees}deg; --distance: {piece.distanceInRem}rem"
		></span>
	{/each}
</span>

<style>
	.piece {
		opacity: 0;
		animation: fly-out 1.1s var(--ease-smooth);
	}
	@keyframes fly-out {
		from {
			opacity: 1;
			transform: rotate(var(--direction)) translateX(5rem);
		}
		60% {
			opacity: 1;
		}
		to {
			opacity: 0;
			transform: rotate(var(--direction)) translateX(var(--distance)) scale(0.3);
		}
	}
</style>
