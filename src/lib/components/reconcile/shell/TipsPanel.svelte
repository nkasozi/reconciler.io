<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { isMotionReduced } from '../motion';
	import { TIPS } from './tips';

	type TipsPanelProps = { onClosed: () => boolean };

	let { onClosed }: TipsPanelProps = $props();

	function closeOnEscape(keyboardEvent: KeyboardEvent): boolean {
		return keyboardEvent.key === 'Escape' ? onClosed() : false;
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

<div class="fixed inset-0 z-[85]">
	<button
		type="button"
		class="absolute inset-0 h-full w-full bg-gray-950 opacity-70"
		aria-label="Close tips"
		onclick={onClosed}
		transition:fade={{ duration: isMotionReduced() ? 0 : 180 }}
	></button>
	<div
		role="dialog"
		aria-label="What you can do"
		class="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col gap-2 overflow-y-auto bg-gray-900 p-5 shadow-2xl"
		transition:fly={{ x: 380, duration: isMotionReduced() ? 0 : 320, opacity: 1 }}
	>
		<div class="mb-2 flex items-center justify-between">
			<h2 class="text-xl font-extrabold text-white">What you can do</h2>
			<button
				type="button"
				class="rounded-control px-3 py-1 text-xl text-gray-300 hover:bg-gray-700 hover:text-white"
				aria-label="Close"
				onclick={onClosed}
			>
				×
			</button>
		</div>
		{#each TIPS as tip (tip.tipTitle)}
			<div class="tip rounded-card flex items-center gap-4 bg-gray-800 p-3">
				<span class="relative h-12 w-20 shrink-0" aria-hidden="true">
					<span
						class="rounded-control absolute top-1 right-0 flex h-10 w-10 items-center justify-center text-sm font-extrabold text-gray-900 {tip.toClass}"
					>
						{tip.toText}
					</span>
					<span
						class="tip-traveller rounded-control absolute top-1 left-0 flex h-10 w-10 items-center justify-center text-sm font-extrabold text-gray-900 shadow-lg {tip.fromClass}"
					>
						{tip.fromText}
					</span>
				</span>
				<span class="min-w-0">
					<strong class="block text-sm text-white">{tip.tipTitle}</strong>
					<span class="block text-sm text-gray-300">{tip.tipText}</span>
				</span>
			</div>
		{/each}
		<p class="mt-2 text-sm text-gray-400">Anything can be undone with ⌘Z or Ctrl Z.</p>
	</div>
</div>

<style>
	.tip-traveller {
		animation: travel 2.6s var(--ease-smooth) infinite;
	}
	@keyframes travel {
		0%,
		15% {
			transform: translateX(0) rotate(0);
		}
		55%,
		80% {
			transform: translateX(1.5rem) rotate(-8deg);
		}
		100% {
			transform: translateX(0) rotate(0);
		}
	}
</style>
