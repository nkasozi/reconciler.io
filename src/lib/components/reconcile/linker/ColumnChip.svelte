<script lang="ts">
	import type { ColumnRole } from '$lib/engine/referenceData/headerNamesByRole';
	import {
		CHIP_CLASSES,
		chooseChipAppearance,
		isPromisingScore,
		ROLE_ICONS
	} from './columnChipModel';
	import type { LinkerColumn, LinkRole, LinkSide } from './linkerModel';
	import PartnerScoreMeter from './PartnerScoreMeter.svelte';

	type ColumnChipProps = {
		side: LinkSide;
		encodedValue: string;
		columnLabel: string;
		sampleValue: string;
		columnRole: ColumnRole;
		linkRoles: LinkRole[];
		isArmed: boolean;
		isTargetHighlighted: boolean;
		partnerScore: number | null;
		registerChip: (column: LinkerColumn, chipElement: HTMLElement) => () => void;
		onChipPointerDown: (pointerEvent: PointerEvent, column: LinkerColumn) => boolean;
		onChipActivated: (column: LinkerColumn) => boolean;
	};

	let {
		side,
		encodedValue,
		columnLabel,
		sampleValue,
		columnRole,
		linkRoles,
		isArmed,
		isTargetHighlighted,
		partnerScore,
		registerChip,
		onChipPointerDown,
		onChipActivated
	}: ColumnChipProps = $props();

	let chipElement: HTMLElement | undefined = $state();
	let column = $derived<LinkerColumn>({ side, encodedValue });

	let isLinked = $derived(linkRoles.length > 0);
	let isPromisingPartner = $derived(isPromisingScore(partnerScore));
	let isStandingOut = $derived(isArmed || linkRoles.includes('pair'));

	let chipClass = $derived(
		CHIP_CLASSES[
			chooseChipAppearance({
				isArmed,
				isTargetHighlighted,
				isPromisingPartner,
				linkRoles
			})
		]
	);
	let iconClass = $derived(isStandingOut ? 'bg-white text-gray-900' : 'bg-gray-800 text-gray-300');
	let sampleClass = $derived(isStandingOut ? 'text-gray-100' : 'text-gray-500');
	let connectorPositionClass = $derived(side === 'left' ? '-right-1.5' : '-left-1.5');
	let connectorClass = $derived(isArmed ? 'scale-125 bg-white' : 'bg-gray-600');

	$effect(() => {
		if (!chipElement) return;
		return registerChip(column, chipElement);
	});
</script>

<button
	bind:this={chipElement}
	type="button"
	data-linker-side={side}
	data-linker-value={encodedValue}
	onpointerdown={(pointerEvent) => onChipPointerDown(pointerEvent, column)}
	onclick={() => onChipActivated(column)}
	class="rounded-control relative flex w-full items-center gap-2 px-2.5 py-2 text-left transition-all duration-200 ease-[var(--ease-spring)] select-none active:scale-95 {chipClass}"
>
	<span
		class="rounded-control flex h-6 w-6 shrink-0 items-center justify-center text-xs font-bold {iconClass}"
		>{ROLE_ICONS[columnRole]}</span
	>
	<span class="min-w-0 flex-1">
		<span class="block truncate text-xs font-semibold sm:text-sm">{columnLabel}</span>
		{#if sampleValue}
			<span class="block truncate text-[11px] {sampleClass}">{sampleValue}</span>
		{/if}
	</span>
	{#if partnerScore !== null}
		<PartnerScoreMeter {partnerScore} {isPromisingPartner} />
	{/if}
	{#if !isLinked}
		<!-- The invisible border around the dot gives fingers a bigger target. -->
		<span
			data-connector
			class="absolute top-1/2 h-3 w-3 -translate-y-1/2 touch-none rounded-full border-2 border-gray-900 transition-all duration-200 before:absolute before:-inset-3 before:content-[''] {connectorPositionClass} {connectorClass}"
		></span>
	{/if}
</button>
