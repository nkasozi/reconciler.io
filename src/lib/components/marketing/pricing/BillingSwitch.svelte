<script lang="ts">
	type BillingSwitchProps = { isBilledYearly: boolean; onSwitched: (isYearly: boolean) => void };

	let { isBilledYearly, onSwitched }: BillingSwitchProps = $props();

	const CHOICES = [
		{ label: 'Monthly', isYearly: false },
		{ label: 'Yearly, 2 months free', isYearly: true }
	];
</script>

<div
	class="rounded-card bg-brand-ink relative mx-auto mt-9 grid w-full max-w-md grid-cols-2 p-1.5"
	role="group"
	aria-label="Billing"
>
	<span
		class="rounded-control bg-brand-orange absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] transition-transform duration-500 ease-[var(--ease-spring)]"
		class:translate-x-full={isBilledYearly}
	></span>
	{#each CHOICES as choice (choice.label)}
		<button
			type="button"
			class="relative h-12 text-sm font-extrabold transition-colors duration-300 sm:text-base {choice.isYearly ===
			isBilledYearly
				? 'text-brand-ink'
				: 'text-white'}"
			aria-pressed={choice.isYearly === isBilledYearly}
			onclick={() => onSwitched(choice.isYearly)}
		>
			{choice.label}
		</button>
	{/each}
</div>
