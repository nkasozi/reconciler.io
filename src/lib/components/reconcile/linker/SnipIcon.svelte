<svg
	class="snip-icon h-4 w-4"
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2.5"
	stroke-linecap="round"
	aria-hidden="true"
>
	<circle cx="6" cy="6" r="3" />
	<circle cx="6" cy="18" r="3" />
	<path d="M8.6 7.6 20 18M8.6 16.4 20 6" />
</svg>

<style>
	.snip-icon {
		animation: snip 1.6s ease-in-out infinite;
	}
	@keyframes snip {
		0%,
		70%,
		100% {
			transform: rotate(0deg);
		}
		78% {
			transform: rotate(-18deg);
		}
		86% {
			transform: rotate(8deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.snip-icon {
			animation: none;
		}
	}
</style>
