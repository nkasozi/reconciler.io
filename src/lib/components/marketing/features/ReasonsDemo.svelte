<!-- Two amounts, one digit pair trading places until they agree. -->
<div class="font-display flex w-full flex-col items-center gap-4 font-extrabold tabular-nums">
	<p class="rounded-card w-full max-w-md bg-white py-4 text-5xl sm:text-7xl">640,000</p>
	<p class="rounded-card w-full max-w-md bg-white py-4 text-5xl sm:text-7xl">
		6<span class="first-digit inline-block">0</span><span class="second-digit inline-block">4</span
		>,000
	</p>
	<p class="reason rounded-control bg-brand-ink px-5 py-2.5 text-xl text-white sm:text-3xl">
		Swapped digits?
	</p>
</div>

<style>
	.first-digit,
	.second-digit {
		width: 1ch;
		color: var(--color-brand-violet);
		animation: swap-right 3.6s infinite;
	}
	.second-digit {
		animation-name: swap-left;
	}
	.reason {
		animation: insist 3.6s infinite;
	}
	@keyframes swap-right {
		0%,
		25%,
		100% {
			transform: none;
			animation-timing-function: var(--ease-spring);
		}
		50%,
		82% {
			transform: translateX(100%);
			animation-timing-function: var(--ease-smooth);
		}
		37% {
			transform: translate(50%, -35%);
		}
	}
	@keyframes swap-left {
		0%,
		25%,
		100% {
			transform: none;
			animation-timing-function: var(--ease-spring);
		}
		50%,
		82% {
			transform: translateX(-100%);
			animation-timing-function: var(--ease-smooth);
		}
		37% {
			transform: translate(-50%, 35%);
		}
	}
	@keyframes insist {
		0%,
		40%,
		62%,
		100% {
			transform: none;
		}
		50% {
			transform: scale(1.18) rotate(-4deg);
		}
	}
</style>
