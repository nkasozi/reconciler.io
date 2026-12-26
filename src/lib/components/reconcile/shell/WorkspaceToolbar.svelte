<script lang="ts">
	import HistoryStepButton from './HistoryStepButton.svelte';
	import { TOOL_BUTTON_CLASS } from './toolButtonClass';

	type WorkspaceToolbarProps = {
		backLabel: string;
		workTitle: string;
		savedCount: number;
		canUndo: boolean;
		canRedo: boolean;
		onBackRequested: () => boolean;
		onRenamed: (newTitle: string) => boolean;
		onUndoRequested: () => boolean;
		onRedoRequested: () => boolean;
		onSavedRequested: () => boolean;
		onTipsRequested: () => boolean;
	};
	type TitleEvent<BaseEvent> = BaseEvent & { currentTarget: HTMLInputElement };

	let {
		backLabel,
		workTitle,
		savedCount,
		canUndo,
		canRedo,
		onBackRequested,
		onRenamed,
		onUndoRequested,
		onRedoRequested,
		onSavedRequested,
		onTipsRequested
	}: WorkspaceToolbarProps = $props();

	function renameWork(changeEvent: TitleEvent<Event>): boolean {
		return onRenamed(changeEvent.currentTarget.value);
	}

	// Leaving the field is what saves the new name.
	function leaveTitleOnEnter(keyboardEvent: TitleEvent<KeyboardEvent>): boolean {
		if (keyboardEvent.key !== 'Enter') return false;

		keyboardEvent.currentTarget.blur();
		return true;
	}
</script>

<div
	class="mb-4 grid grid-cols-[auto_1fr] items-center gap-2 lg:grid-cols-[1fr_minmax(0,32rem)_1fr]"
>
	<button
		type="button"
		class="group justify-self-start {TOOL_BUTTON_CLASS}"
		onclick={onBackRequested}
	>
		<svg
			viewBox="0 0 16 16"
			class="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1"
			fill="none"
			stroke="currentColor"
			stroke-width="2.4"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M14 8H2m5-5L2 8l5 5" />
		</svg>
		{backLabel}
	</button>

	<input
		type="text"
		value={workTitle}
		aria-label="Name of this reconciliation"
		title="Click to rename"
		onchange={renameWork}
		onkeydown={leaveTitleOnEnter}
		class="rounded-control order-last col-span-2 h-9 w-full min-w-0 truncate border-transparent bg-gray-900 px-2 text-center text-base font-bold text-white hover:bg-gray-800 focus:border-blue-400 focus:bg-gray-800 focus:ring-blue-400 lg:order-none lg:col-span-1"
	/>

	<div class="flex items-center gap-2 justify-self-end">
		<HistoryStepButton direction="undo" isEnabled={canUndo} onStepRequested={onUndoRequested} />
		<HistoryStepButton direction="redo" isEnabled={canRedo} onStepRequested={onRedoRequested} />
		<button type="button" class={TOOL_BUTTON_CLASS} onclick={onSavedRequested}>
			Saved
			<span
				class="rounded-control flex h-5 min-w-5 items-center justify-center bg-gray-700 px-1 text-xs"
			>
				{savedCount}
			</span>
		</button>
		<button type="button" class={TOOL_BUTTON_CLASS} onclick={onTipsRequested}>Tips</button>
	</div>
</div>
