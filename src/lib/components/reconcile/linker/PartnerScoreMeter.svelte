<script lang="ts">
	type PartnerScoreMeterProps = { partnerScore: number; isPromisingPartner: boolean };

	let { partnerScore, isPromisingPartner }: PartnerScoreMeterProps = $props();

	let textClass = $derived(isPromisingPartner ? 'text-green-300' : 'text-gray-400');
	let barClass = $derived(isPromisingPartner ? 'bg-green-500' : 'bg-gray-600');
</script>

<span
	class="flex w-11 shrink-0 flex-col items-end gap-1 text-xs font-extrabold tabular-nums {textClass}"
	title="{partnerScore}% of the values are found here"
>
	{partnerScore}%
	<span class="rounded-control h-1 w-full overflow-hidden bg-gray-900">
		<span
			class="rounded-control block h-full transition-[width] duration-500 ease-[var(--ease-spring)] {barClass}"
			style="width: {partnerScore}%"
		></span>
	</span>
</span>
