<script lang="ts">
	import { onMount } from 'svelte';
	import { SUPPORTED_FILE_EXTENSIONS } from '$lib/ports/tableFileReader';
	import { popIn } from '../motion';
	import type { CardMenuGroup } from './cardMenuGroups';

	type CardMenuProps = {
		menuTitle: string;
		menuSubtitle: string;
		anchorBox: { left: number; bottom: number };
		menuGroups: CardMenuGroup[];
		onChoiceMade: (dropKey: string) => boolean;
		onReplaced: ((newerFile: File) => boolean) | null;
		onRemoved: (() => boolean) | null;
		onClosed: () => boolean;
	};

	const MENU_WIDTH_IN_PIXELS = 272;
	const SCREEN_MARGIN_IN_PIXELS = 12;
	const GAP_BELOW_CARD_IN_PIXELS = 8;

	let {
		menuTitle,
		menuSubtitle,
		anchorBox,
		menuGroups,
		onChoiceMade,
		onReplaced,
		onRemoved,
		onClosed
	}: CardMenuProps = $props();

	let menuElement: HTMLElement | undefined = $state();
	let menuHeight = $state(0);
	let viewportSize = $state({ width: 1000, height: 800 });

	let menuLeft = $derived(keepOnScreen(anchorBox.left, MENU_WIDTH_IN_PIXELS, viewportSize.width));
	let menuTop = $derived(
		keepOnScreen(anchorBox.bottom + GAP_BELOW_CARD_IN_PIXELS, menuHeight, viewportSize.height)
	);
	let availableGroups = $derived(
		menuGroups.filter((menuGroup) => menuGroup.groupChoices.length > 0)
	);
	let hasFileActions = $derived(onReplaced !== null || onRemoved !== null);

	onMount(() => {
		viewportSize = { width: window.innerWidth, height: window.innerHeight };
		menuElement?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });

		// Waits a moment, so the press that opened the menu does not close it straight away.
		const openingTimer = setTimeout(
			() => window.addEventListener('pointerdown', closeWhenPressedOutside),
			0
		);
		return () => {
			clearTimeout(openingTimer);
			window.removeEventListener('pointerdown', closeWhenPressedOutside);
		};
	});

	function keepOnScreen(preferredStart: number, menuSize: number, screenSize: number): number {
		const furthestStart = screenSize - menuSize - SCREEN_MARGIN_IN_PIXELS;
		return Math.max(SCREEN_MARGIN_IN_PIXELS, Math.min(preferredStart, furthestStart));
	}

	function closeWhenPressedOutside(pointerEvent: PointerEvent): boolean {
		const isInsideMenu = menuElement?.contains(pointerEvent.target as Node) ?? false;
		return isInsideMenu ? false : onClosed();
	}

	function closeOnEscape(keyboardEvent: KeyboardEvent): boolean {
		return keyboardEvent.key === 'Escape' ? onClosed() : false;
	}

	function chooseNewerFile(changeEvent: Event & { currentTarget: HTMLInputElement }): boolean {
		const chosenFile = changeEvent.currentTarget.files?.[0];
		return chosenFile && onReplaced ? onReplaced(chosenFile) : false;
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

<div
	bind:this={menuElement}
	bind:clientHeight={menuHeight}
	role="dialog"
	aria-label={menuTitle}
	class="rounded-card fixed z-[90] max-h-[80vh] overflow-y-auto bg-gray-950 p-3 shadow-2xl ring-1 ring-gray-600"
	style="left: {menuLeft}px; top: {menuTop}px; width: {MENU_WIDTH_IN_PIXELS}px"
	in:popIn={{ duration: 260 }}
>
	<p class="truncate text-sm font-bold text-white">{menuTitle}</p>
	<p class="mb-2 truncate text-xs text-gray-400">{menuSubtitle}</p>

	{#each availableGroups as menuGroup (menuGroup.groupTitle)}
		<p class="mt-2 mb-1 text-xs font-bold text-gray-400">{menuGroup.groupTitle}</p>
		{#each menuGroup.groupChoices as groupChoice (groupChoice.dropKey)}
			<button
				type="button"
				class="rounded-control flex w-full items-center gap-2 p-1.5 text-left text-sm font-semibold text-white transition-colors hover:bg-gray-700 focus:bg-gray-700 focus:outline-none"
				onclick={() => onChoiceMade(groupChoice.dropKey)}
			>
				<span
					class="rounded-control flex h-6 min-w-6 items-center justify-center px-1 text-xs font-extrabold text-gray-900 {groupChoice.badgeClass}"
				>
					{groupChoice.badgeText}
				</span>
				<span class="truncate">{groupChoice.choiceLabel}</span>
			</button>
		{/each}
	{/each}

	{#if hasFileActions}
		<div class="mt-2 border-t border-gray-700 pt-2">
			{#if onReplaced}
				<label
					class="rounded-control flex w-full cursor-pointer items-center gap-2 p-1.5 text-sm font-semibold text-gray-200 transition-colors focus-within:bg-gray-700 hover:bg-gray-700"
				>
					<span class="w-6 text-center" aria-hidden="true">⟳</span> Replace with a newer file…
					<input
						type="file"
						class="sr-only"
						accept={SUPPORTED_FILE_EXTENSIONS.join(',')}
						onchange={chooseNewerFile}
					/>
				</label>
			{/if}
			{#if onRemoved}
				<button
					type="button"
					class="rounded-control flex w-full items-center gap-2 p-1.5 text-left text-sm font-semibold text-red-300 transition-colors hover:bg-red-400 hover:text-gray-900"
					onclick={onRemoved}
				>
					<span class="w-6 text-center" aria-hidden="true">×</span> Remove
				</button>
			{/if}
		</div>
	{/if}
</div>
