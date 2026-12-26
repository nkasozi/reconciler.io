<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ColumnOption } from '$lib/engine/planEditing';
	import type { TableOverview } from '$lib/ports/matchingEngine';
	import { riseIn, staggerDelay } from '../motion';
	import SideCard from '../SideCard.svelte';
	import ColumnChip from './ColumnChip.svelte';
	import { listLinkRoles, readColumnRole, readSampleValue } from './columnChipModel';
	import type { LinkerColumn, LinkSide, LinkView } from './linkerModel';

	type ColumnChipListProps = {
		side: LinkSide;
		tableLabel: string;
		overview: TableOverview;
		columnOptions: ColumnOption[];
		header: Snippet;
		entranceDelay: number;
		links: LinkView[];
		isTargetHighlighted: boolean;
		partnerScoreByValue: Record<string, number>;
		isColumnArmed: (column: LinkerColumn) => boolean;
		registerChip: (column: LinkerColumn, chipElement: HTMLElement) => () => void;
		onChipPointerDown: (pointerEvent: PointerEvent, column: LinkerColumn) => boolean;
		onChipActivated: (column: LinkerColumn) => boolean;
	};

	let {
		side,
		tableLabel,
		overview,
		columnOptions,
		header,
		entranceDelay,
		links,
		isTargetHighlighted,
		partnerScoreByValue,
		isColumnArmed,
		registerChip,
		onChipPointerDown,
		onChipActivated
	}: ColumnChipListProps = $props();

	function findPartnerScore(encodedValue: string): number | null {
		return isTargetHighlighted ? (partnerScoreByValue[encodedValue] ?? null) : null;
	}
</script>

<SideCard {side}>
	{@render header()}
	<div class="space-y-2 border-t border-gray-700 pt-3">
		<p class="truncate text-[11px] font-bold tracking-wider text-gray-400 uppercase">
			Columns in {tableLabel}
		</p>
		{#each columnOptions as { optionValue, optionLabel }, chipPosition (optionValue)}
			{@const column = { side, encodedValue: optionValue }}
			<div in:riseIn={{ delay: staggerDelay(chipPosition, entranceDelay), distance: 10 }}>
				<ColumnChip
					{side}
					encodedValue={optionValue}
					columnLabel={optionLabel}
					sampleValue={readSampleValue(overview, optionValue)}
					columnRole={readColumnRole(overview, optionValue)}
					linkRoles={listLinkRoles(links, column)}
					isArmed={isColumnArmed(column)}
					{isTargetHighlighted}
					partnerScore={findPartnerScore(optionValue)}
					{registerChip}
					{onChipPointerDown}
					{onChipActivated}
				/>
			</div>
		{/each}
	</div>
</SideCard>
