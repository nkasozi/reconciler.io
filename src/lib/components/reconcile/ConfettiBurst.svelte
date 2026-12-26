<script lang="ts">
	import { buildConfettiPieces, type ConfettiPiece } from './confettiPieces';
	import { isMotionReduced } from './motion';

	/** Each new key sets off another burst. Zero means there is nothing to celebrate. */
	type ConfettiBurstProps = { burstKey: number };

	let { burstKey }: ConfettiBurstProps = $props();

	let shouldCelebrate = $derived(burstKey !== 0 && !isMotionReduced());
	let confettiPieces = $derived(shouldCelebrate ? buildConfettiPieces(burstKey) : []);

	function describeFlight(confettiPiece: ConfettiPiece): string {
		return [
			`--drift-x: ${confettiPiece.horizontalDrift}px`,
			`--lift-y: ${confettiPiece.verticalLift}px`,
			`--spin: ${confettiPiece.spinDegrees}deg`,
			`animation-delay: ${confettiPiece.delayInMilliseconds}ms`,
			`width: ${confettiPiece.widthInPixels}px`,
			`height: ${confettiPiece.heightInPixels}px`
		].join('; ');
	}
</script>

<div
	class="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
	aria-hidden="true"
>
	{#each confettiPieces as confettiPiece (confettiPiece.pieceId)}
		<span
			class="confetti-piece absolute {confettiPiece.colorClass} {confettiPiece.shapeClass}"
			style={describeFlight(confettiPiece)}
		></span>
	{/each}
</div>

<style>
	.confetti-piece {
		opacity: 0;
		animation: confetti-flight 1.6s cubic-bezier(0.15, 0.7, 0.35, 1) forwards;
	}
	@keyframes confetti-flight {
		0% {
			opacity: 1;
			transform: translate(0, 0) rotate(0) scale(0.4);
		}
		35% {
			opacity: 1;
			transform: translate(calc(var(--drift-x) * 0.8), var(--lift-y))
				rotate(calc(var(--spin) * 0.4)) scale(1);
		}
		100% {
			opacity: 0;
			transform: translate(var(--drift-x), calc(var(--lift-y) + 320px)) rotate(var(--spin))
				scale(0.9);
		}
	}
</style>
