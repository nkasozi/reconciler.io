<script lang="ts">
	type MenuIconProps = { isOpen: boolean };

	let { isOpen }: MenuIconProps = $props();
</script>

<svg
	class="h-6 w-6"
	class:is-open={isOpen}
	viewBox="0 0 24 24"
	stroke="currentColor"
	stroke-width="2.4"
	stroke-linecap="round"
	aria-hidden="true"
>
	<path class="top-line" d="M4 7h16" />
	<path class="middle-line" d="M4 12h16" />
	<path class="bottom-line" d="M4 17h16" />
</svg>

<style>
	path {
		transform-origin: 12px 12px;
		transition:
			transform 0.3s var(--ease-spring),
			opacity 0.15s linear;
	}
	.is-open .top-line {
		transform: translateY(5px) rotate(45deg);
	}
	.is-open .middle-line {
		opacity: 0;
	}
	.is-open .bottom-line {
		transform: translateY(-5px) rotate(-45deg);
	}
</style>
