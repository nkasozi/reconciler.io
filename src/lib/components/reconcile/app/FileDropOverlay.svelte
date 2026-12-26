<script lang="ts">
	type FileDropOverlayProps = { isOverFileCard: boolean };

	let { isOverFileCard }: FileDropOverlayProps = $props();
	let instruction = $derived(
		isOverFileCard
			? 'Let go to replace this file'
			: 'Let go to add, or hold over a card to replace it'
	);
</script>

<div
	class="rounded-card pointer-events-none fixed inset-2 z-[70] flex items-end justify-center border-4 border-dashed border-green-500 pb-6"
>
	<p class="rounded-card bg-green-500 px-5 py-3 text-lg font-extrabold text-gray-900 shadow-2xl">
		{instruction}
	</p>
</div>
