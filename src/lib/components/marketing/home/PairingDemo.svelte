<script lang="ts">
	import { DEMO_ROWS, type DemoVerdict } from './pairingDemoRows';

	const VERDICT_CLASSES: Record<DemoVerdict, string> = {
		agrees: 'bg-green-500 text-white',
		differs: 'bg-orange-400 text-gray-900',
		only_in_books: 'bg-blue-500 text-white'
	};
	const AMOUNT_CLASSES: Record<DemoVerdict, string> = {
		agrees: 'text-white',
		differs: 'text-orange-300',
		only_in_books: 'text-blue-300'
	};
	const DELAY_BETWEEN_ROWS_IN_MILLISECONDS = 260;

	let playCount = $state(0);

	function playAgain(): void {
		playCount += 1;
	}
</script>

<div class="rounded-card bg-gray-800 p-3 shadow-2xl ring-1 ring-gray-700 sm:p-6">
	<div class="grid grid-cols-[1fr_7.5rem_1fr] items-center gap-2 pb-3 sm:grid-cols-[1fr_11rem_1fr]">
		<p class="flex items-center justify-center gap-2 text-sm font-bold text-white sm:text-base">
			<span class="rounded-control flex h-7 w-7 items-center justify-center bg-blue-500">A</span>
			Books
		</p>
		<button
			type="button"
			class="rounded-control h-8 text-xs font-bold text-gray-400 transition-colors hover:bg-gray-700 hover:text-white"
			onclick={playAgain}
		>
			Play again
		</button>
		<p class="flex items-center justify-center gap-2 text-sm font-bold text-white sm:text-base">
			<span class="rounded-control flex h-7 w-7 items-center justify-center bg-red-400">B</span>
			Bank
		</p>
	</div>

	{#key playCount}
		<ul class="space-y-2">
			{#each DEMO_ROWS as demoRow, rowPosition (demoRow.reference)}
				<li
					class="grid grid-cols-[1fr_7.5rem_1fr] items-center gap-2 sm:grid-cols-[1fr_11rem_1fr]"
					style="--row-delay: {rowPosition * DELAY_BETWEEN_ROWS_IN_MILLISECONDS}ms"
				>
					<span class="from-left rounded-control bg-gray-900 px-2 py-2.5 text-center sm:px-4">
						<span class="block text-xs text-gray-400">{demoRow.reference}</span>
						<span
							class="block text-sm font-bold tabular-nums sm:text-lg {AMOUNT_CLASSES[
								demoRow.verdict
							]}"
						>
							{demoRow.booksAmount}
						</span>
					</span>

					<span
						class="verdict rounded-control mx-auto w-full px-1 py-1.5 text-center text-xs font-extrabold sm:text-sm {VERDICT_CLASSES[
							demoRow.verdict
						]}"
					>
						{demoRow.explanation}
					</span>

					{#if demoRow.bankAmount}
						<span class="from-right rounded-control bg-gray-900 px-2 py-2.5 text-center sm:px-4">
							<span class="block text-xs text-gray-400">{demoRow.reference}</span>
							<span
								class="block text-sm font-bold tabular-nums sm:text-lg {AMOUNT_CLASSES[
									demoRow.verdict
								]}"
							>
								{demoRow.bankAmount}
							</span>
						</span>
					{:else}
						<span
							class="from-right rounded-control flex h-full items-center justify-center border-2 border-dashed border-gray-600 text-xs text-gray-400 sm:text-sm"
						>
							Missing
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	{/key}
</div>

<style>
	.from-left {
		animation: slide-from-left 0.7s var(--ease-spring) var(--row-delay) backwards;
	}
	.from-right {
		animation: slide-from-right 0.7s var(--ease-spring) var(--row-delay) backwards;
	}
	/* The verdict lands just after its two halves have met. */
	.verdict {
		animation: stamp 0.45s var(--ease-spring) calc(var(--row-delay) + 0.45s) backwards;
	}
	@keyframes slide-from-left {
		from {
			opacity: 0;
			transform: translateX(-2.5rem) rotate(-3deg);
		}
	}
	@keyframes slide-from-right {
		from {
			opacity: 0;
			transform: translateX(2.5rem) rotate(3deg);
		}
	}
	@keyframes stamp {
		from {
			opacity: 0;
			transform: scale(0.4);
		}
	}
</style>
