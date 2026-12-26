<script lang="ts">
	import { TOOL_BUTTON_CLASS } from './toolButtonClass';

	type HistoryStepButtonProps = {
		direction: 'undo' | 'redo';
		isEnabled: boolean;
		onStepRequested: () => boolean;
	};

	let { direction, isEnabled, onStepRequested }: HistoryStepButtonProps = $props();

	let stepLabel = $derived(direction === 'undo' ? 'Undo' : 'Redo');
	let arrowDirectionClass = $derived(direction === 'redo' ? '-scale-x-100' : '');
</script>

<button
	type="button"
	class="w-9 justify-center !px-0 {TOOL_BUTTON_CLASS}"
	disabled={!isEnabled}
	onclick={onStepRequested}
	aria-label={stepLabel}
	title={stepLabel}
>
	<svg
		viewBox="0 0 16 16"
		class="h-4 w-4 {arrowDirectionClass}"
		fill="none"
		stroke="currentColor"
		stroke-width="2.2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M5 2 2 5l3 3M2 5h7.5a4.25 4.25 0 0 1 0 8.5H5" />
	</svg>
</button>
