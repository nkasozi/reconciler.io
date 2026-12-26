<script lang="ts">
	import { popIn } from '../motion';
	import type { DropChoice } from './dropChoices';

	type DropZonesProps = {
		dropChoices: DropChoice[];
		hoveredDropKey: string | null;
		targetName?: string;
	};
	type ZoneStyle = {
		iconText: string;
		restingClass: string;
		hoveredClass: string;
	};

	const ZONE_STYLES: Record<DropChoice['choiceKind'], ZoneStyle> = {
		match: {
			iconText: '⇄',
			restingClass: 'border-green-500 text-green-300',
			hoveredClass: 'border-white text-gray-900 flex-[1.5] bg-green-500'
		},
		combine: {
			iconText: '+',
			restingClass: 'border-blue-500 text-blue-300',
			hoveredClass: 'border-white text-gray-900 flex-[1.5] bg-blue-500'
		}
	};

	let { dropChoices, hoveredDropKey, targetName = '' }: DropZonesProps = $props();

	function zoneClass({ choiceKind, dropKey }: DropChoice): string {
		const { hoveredClass, restingClass } = ZONE_STYLES[choiceKind];
		return hoveredDropKey === dropKey ? hoveredClass : restingClass;
	}

	function zoneLabel({ choiceLabel }: DropChoice): string {
		return targetName ? `${choiceLabel} with ${targetName}` : choiceLabel;
	}
</script>

<div
	class="rounded-card absolute -inset-1 z-30 flex gap-1 bg-gray-900 p-1 shadow-2xl"
	in:popIn={{ duration: 260 }}
>
	{#each dropChoices as dropChoice (dropChoice.dropKey)}
		<div
			data-drop-key={dropChoice.dropKey}
			class="rounded-control flex min-w-0 flex-1 flex-col items-center justify-center border-2 border-dashed px-1 text-center text-xs font-extrabold transition-all duration-200 ease-[var(--ease-spring)]
				{zoneClass(dropChoice)}"
		>
			<span class="pointer-events-none text-base leading-none">
				{ZONE_STYLES[dropChoice.choiceKind].iconText}
			</span>
			<span class="pointer-events-none max-w-full truncate">{zoneLabel(dropChoice)}</span>
		</div>
	{/each}
</div>
