<script lang="ts">
	type BrandLogoProps = { isCompact?: boolean };

	let { isCompact = false }: BrandLogoProps = $props();
	let markSizeClass = $derived(isCompact ? 'h-10 w-10' : 'h-12 w-12');
	let wordmarkSizeClass = $derived(isCompact ? 'text-[1.4rem]' : 'text-3xl');
</script>

<!-- Two files overlap, and where they meet is the match. -->
<span class="brand-logo flex items-center gap-3" role="img" aria-label="Reconciler.io">
	<svg
		class="{markSizeClass} shrink-0 overflow-visible"
		viewBox="0 0 40 40"
		fill="none"
		aria-hidden="true"
	>
		<rect class="first-file fill-blue-500" x="1" y="1" width="26" height="26" rx="7" />
		<rect class="second-file fill-red-400" x="13" y="13" width="26" height="26" rx="7" />
		<circle class="match-point fill-orange-400" cx="34" cy="6" r="4" />
		<circle class="match-point fill-green-500" cx="6" cy="34" r="4" />
		<rect class="match fill-white" x="11" y="11" width="18" height="18" rx="6" />
		<path
			class="match-check stroke-green-500"
			d="m15.5 20.3 3.2 3.2 6-6.6"
			stroke-width="3.2"
			stroke-linecap="round"
			stroke-linejoin="round"
			pathLength="1"
		/>
	</svg>
	<span
		class="{wordmarkSizeClass} leading-none font-black tracking-[-0.02em] text-white"
		aria-hidden="true"
	>
		Reconciler<span class="text-orange-400">.</span><span class="text-blue-400">io</span>
	</span>
</span>

<style>
	.first-file,
	.second-file,
	.match,
	.match-point {
		transform-box: fill-box;
		transform-origin: center;
		transition: transform 0.45s var(--ease-spring);
	}
	.match-check {
		stroke-dasharray: 1;
	}
	.brand-logo:hover .first-file {
		transform: translate(-2px, -2px) rotate(-7deg);
	}
	.brand-logo:hover .second-file {
		transform: translate(2px, 2px) rotate(7deg);
	}
	.brand-logo:hover .match {
		transform: scale(1.12);
	}
	.brand-logo:hover .match-point {
		transform: scale(1.35);
	}
	.brand-logo:hover .match-check {
		animation: draw-check 0.6s var(--ease-smooth);
	}
	@keyframes draw-check {
		from {
			stroke-dashoffset: 1;
		}
	}
</style>
