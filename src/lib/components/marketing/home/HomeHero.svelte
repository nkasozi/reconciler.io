<script lang="ts">
	import PairingDemo from './PairingDemo.svelte';

	type HomeHeroProps = { onWaitlistRequested: () => void };

	let { onWaitlistRequested }: HomeHeroProps = $props();
</script>

<section class="mx-auto max-w-6xl px-4 pt-12 text-center sm:px-6 sm:pt-20">
	<h1
		class="mx-auto max-w-4xl text-4xl leading-[1.05] font-black tracking-[-0.03em] text-balance text-white sm:text-6xl lg:text-7xl"
	>
		Find exactly what doesn't add up
	</h1>
	<p class="mx-auto mt-5 max-w-2xl text-lg text-balance text-gray-300 sm:text-xl">
		Drop in your books and your bank statement, or any two files that should agree. Reconciler pairs
		every row and tells you which ones don't, and why.
	</p>

	<div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
		<a
			href="/reconcile"
			class="rounded-control flex h-14 w-full items-center justify-center bg-green-500 px-8 text-lg font-extrabold text-white shadow-lg transition-all duration-200 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-green-600 active:scale-95 sm:w-56"
		>
			Reconcile files
		</a>
		<button
			type="button"
			class="rounded-control h-14 w-full bg-gray-800 px-8 text-lg font-bold text-white ring-1 ring-gray-600 transition-all duration-200 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-gray-700 active:scale-95 sm:w-56"
			onclick={onWaitlistRequested}
		>
			Join the waitlist
		</button>
	</div>
	<p class="mt-4 text-sm text-gray-400">Free to use. Your files never leave your device.</p>

	<div class="mx-auto mt-12 max-w-4xl">
		<PairingDemo />
	</div>
</section>
