<script lang="ts">
	import { popIn } from '../motion';
	import type { ScreenPoint } from './linkGeometry';
	import type { LinkRole, LinkView } from './linkerModel';
	import { chooseArrowLeft, choosePopoverLeft, POPOVER_WIDTH_IN_PIXELS } from './popoverPlacement';
	import SnipIcon from './SnipIcon.svelte';

	type LinkActionPopoverProps = {
		link: LinkView;
		linkTitle: string;
		anchorPoint: ScreenPoint;
		containerWidth: number;
		isSuggested: boolean;
		onUnlinked: (ruleId: string) => boolean;
		onRoleChanged: (ruleId: string, newRole: LinkRole) => boolean;
		onKept: (ruleId: string) => boolean;
		onSettingsOpened: (ruleId: string) => boolean;
	};

	let {
		link,
		linkTitle,
		anchorPoint,
		containerWidth,
		isSuggested,
		onUnlinked,
		onRoleChanged,
		onKept,
		onSettingsOpened
	}: LinkActionPopoverProps = $props();

	const GAP_BELOW_POINTER_IN_PIXELS = 14;
	const HALF_ARROW_WIDTH_IN_PIXELS = 6;

	const SWITCH_ROLE_LABELS: Record<LinkRole, string> = {
		pair: '⇄ Pair rows by it',
		check: '✓ Just check it'
	};
	const SECONDARY_BUTTON_CLASS =
		'rounded-control bg-gray-800 px-2 py-1.5 text-xs font-bold text-gray-100 transition-all hover:bg-gray-700 active:scale-95';

	let popoverLeft = $derived(choosePopoverLeft(anchorPoint.x, containerWidth));
	let popoverTop = $derived(anchorPoint.y + GAP_BELOW_POINTER_IN_PIXELS);
	let arrowLeft = $derived(
		chooseArrowLeft(anchorPoint.x, popoverLeft) - HALF_ARROW_WIDTH_IN_PIXELS
	);
	let otherRole = $derived<LinkRole>(link.role === 'pair' ? 'check' : 'pair');
</script>

<div
	data-link-popover
	class="absolute z-30"
	style="left: {popoverLeft}px; top: {popoverTop}px; width: {POPOVER_WIDTH_IN_PIXELS}px"
	in:popIn={{ duration: 360 }}
	out:popIn={{ duration: 160 }}
	role="dialog"
	aria-label="Link options"
>
	<span class="absolute -top-1.5 h-3 w-3 rotate-45 bg-gray-950" style="left: {arrowLeft}px"></span>
	<div class="rounded-card relative bg-gray-950 p-2 shadow-2xl ring-1 ring-gray-700">
		<p class="truncate px-1 pb-1.5 text-xs font-bold text-white">{linkTitle}</p>
		<div class="grid grid-cols-2 gap-1.5">
			<button
				type="button"
				class="rounded-control col-span-2 flex items-center justify-center gap-1.5 bg-red-400 py-2 text-sm font-extrabold text-gray-900 transition-all hover:bg-red-500 active:scale-95"
				onclick={() => onUnlinked(link.ruleId)}
			>
				<SnipIcon />
				Unlink
			</button>
			{#if isSuggested}
				<button
					type="button"
					class="rounded-control col-span-2 bg-green-500 py-1.5 text-xs font-bold text-gray-900 transition-all hover:bg-green-600 active:scale-95"
					onclick={() => onKept(link.ruleId)}
				>
					✓ Looks right, keep it
				</button>
			{/if}
			<button
				type="button"
				class={SECONDARY_BUTTON_CLASS}
				onclick={() => onRoleChanged(link.ruleId, otherRole)}
			>
				{SWITCH_ROLE_LABELS[otherRole]}
			</button>
			<button
				type="button"
				class={SECONDARY_BUTTON_CLASS}
				onclick={() => onSettingsOpened(link.ruleId)}
			>
				⚙ Tolerance
			</button>
		</div>
		<p class="px-1 pt-1.5 text-[11px] text-gray-400">
			Tip: drag either end dot onto another column to move this link.
		</p>
	</div>
</div>
