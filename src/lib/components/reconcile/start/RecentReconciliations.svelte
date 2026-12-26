<script lang="ts">
	import type { SavedReconciliation } from '../../../ports/reconciliationRepository';
	import SavedReconciliationItem from '../history/SavedReconciliationItem.svelte';
	import { riseIn } from '../motion';

	type RecentReconciliationsProps = {
		savedReconciliations: SavedReconciliation[];
		onSavedOpened: (reconciliationId: string) => boolean;
		onSavedRenamed: (reconciliationId: string, newTitle: string) => boolean;
		onSavedDeleted: (reconciliationId: string) => boolean;
	};

	const MAXIMUM_ITEMS_SHOWN = 4;

	let {
		savedReconciliations,
		onSavedOpened,
		onSavedRenamed,
		onSavedDeleted
	}: RecentReconciliationsProps = $props();

	const currentTime = Date.now();

	let recentReconciliations = $derived(savedReconciliations.slice(0, MAXIMUM_ITEMS_SHOWN));
</script>

<section class="mt-10" in:riseIn={{ delay: 200 }}>
	<h2 class="mb-4 text-center text-lg font-bold text-white">Pick up where you left off</h2>
	<div class="flex flex-wrap justify-center gap-3">
		{#each recentReconciliations as record (record.reconciliationId)}
			<div
				class="rounded-card w-full bg-gray-800 p-1 ring-1 ring-gray-700 sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]"
			>
				<SavedReconciliationItem
					{record}
					{currentTime}
					isCentered
					isActive={false}
					onOpenRequested={onSavedOpened}
					onRenamed={onSavedRenamed}
					onDeleted={onSavedDeleted}
				/>
			</div>
		{/each}
	</div>
</section>
