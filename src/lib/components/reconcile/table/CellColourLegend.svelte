<script lang="ts">
	const LEGEND_ENTRIES = [
		{
			swatchClass: 'bg-red-950 ring-2 ring-red-400 ring-inset',
			meaning: 'Value that disagrees'
		},
		{
			swatchClass: 'bg-orange-950 ring-2 ring-orange-400 ring-inset',
			meaning: 'Value with no partner'
		},
		{
			swatchClass: 'bg-green-950',
			meaning: 'Value that agrees'
		}
	];
</script>

<div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gray-400">
	{#each LEGEND_ENTRIES as { swatchClass, meaning } (meaning)}
		<span class="flex items-center gap-1.5">
			<span class="h-3 w-3 rounded-sm {swatchClass}"></span>
			{meaning}
		</span>
	{/each}
	<span>Tap a row or a coloured cell to see exactly why.</span>
</div>
