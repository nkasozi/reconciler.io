<script lang="ts">
	type BrandMarkProps = { sizeClass: string };

	let { sizeClass }: BrandMarkProps = $props();
</script>

<!--
	Three records, each split between two files. The halves are cut at different places, so they only
	make a circle when every row lines up. Set --spread (0 together, 1 apart) to pull them open.
-->
<svg class="{sizeClass} shrink-0 overflow-visible" viewBox="0 0 40 40" aria-hidden="true">
	<g class="left-half">
		<path class="fill-brand-coral" d="M2.54 12.5A19 19 0 0 1 23 1.24V12.5Z" />
		<path class="fill-brand-orange" d="M1.81 14.5A19 19 0 0 0 1.81 25.5H15V14.5Z" />
		<path class="fill-brand-coral" d="M2.54 27.5H23V38.76A19 19 0 0 1 2.54 27.5Z" />
	</g>
	<g class="right-half">
		<path class="fill-brand-cyan" d="M25 1.67A19 19 0 0 1 37.46 12.5H25Z" />
		<path class="fill-brand-mint" d="M17 14.5H38.19A19 19 0 0 1 38.19 25.5H17Z" />
		<path class="fill-brand-cyan" d="M25 27.5H37.46A19 19 0 0 1 25 38.33Z" />
	</g>
</svg>

<style>
	.left-half,
	.right-half {
		transform-box: view-box;
		transform-origin: center;
	}
	.left-half {
		transform: translate(calc(var(--spread, 0) * -22px), calc(var(--spread, 0) * -7px))
			rotate(calc(var(--spread, 0) * -28deg));
	}
	.right-half {
		transform: translate(calc(var(--spread, 0) * 22px), calc(var(--spread, 0) * 7px))
			rotate(calc(var(--spread, 0) * 28deg));
	}
</style>
