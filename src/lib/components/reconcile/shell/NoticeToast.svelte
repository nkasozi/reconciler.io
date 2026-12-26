<script lang="ts">
	import { popIn } from '../motion';
	import type { WorkspaceNotice } from '../workspace/workspaceState.svelte';

	type NoticeToastProps = {
		notice: WorkspaceNotice | null;
		busyMessage: string;
		onUndoRequested: () => boolean;
		onExpired: (noticeId: number) => boolean;
	};

	// Long enough to read the notice and still reach for Undo.
	const NOTICE_LIFETIME_IN_MILLISECONDS = 7000;

	let { notice, busyMessage, onUndoRequested, onExpired }: NoticeToastProps = $props();

	$effect(() => {
		if (!notice) return;

		const { noticeId } = notice;
		const expiryTimer = setTimeout(() => onExpired(noticeId), NOTICE_LIFETIME_IN_MILLISECONDS);
		return () => clearTimeout(expiryTimer);
	});
</script>

<div
	class="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex justify-center px-4"
	aria-live="polite"
>
	{#if busyMessage}
		<div
			class="rounded-card flex max-w-full items-center gap-3 bg-gray-700 px-4 py-2.5 text-sm font-bold text-white shadow-2xl"
			in:popIn={{ duration: 260, delay: 250 }}
		>
			<span
				class="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-gray-500 border-t-green-400"
			></span>
			<span class="truncate">{busyMessage}…</span>
		</div>
	{:else if notice}
		{#key notice.noticeId}
			<div
				class="rounded-card pointer-events-auto flex max-w-full items-center gap-3 bg-gray-700 py-2 pr-2 pl-4 text-sm font-semibold text-white shadow-2xl"
				in:popIn={{ duration: 320 }}
			>
				<span class="min-w-0 truncate py-0.5">{notice.noticeText}</span>
				{#if notice.canUndo}
					<button
						type="button"
						class="rounded-control shrink-0 bg-gray-900 px-3 py-1.5 font-bold text-green-300 transition-colors hover:bg-green-500 hover:text-gray-900"
						onclick={onUndoRequested}
					>
						Undo
					</button>
				{/if}
			</div>
		{/key}
	{/if}
</div>
