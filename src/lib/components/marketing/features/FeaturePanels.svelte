<script lang="ts">
	import ChainDemo from './ChainDemo.svelte';
	import FeaturePanel from './FeaturePanel.svelte';
	import FilesDemo from './FilesDemo.svelte';
	import LinksDemo from './LinksDemo.svelte';
	import ReasonsDemo from './ReasonsDemo.svelte';
</script>

<ul>
	<FeaturePanel
		title="Bring whatever you have"
		description="Spreadsheets, PDFs, bank downloads, even a photo of a statement. Headers in odd places are fine."
		colorClass="bg-brand-cyan"
	>
		{#snippet demo()}<FilesDemo />{/snippet}
	</FeaturePanel>
	<FeaturePanel
		title="The columns link themselves"
		description="It works out which columns belong together. Drag a link if you know better, and undo it if you don't."
		colorClass="bg-brand-orange"
	>
		{#snippet demo()}<LinksDemo />{/snippet}
	</FeaturePanel>
	<FeaturePanel
		title="It tells you why"
		description="Not just red rows. What was found, what was expected, how far off it is, and what probably happened."
		colorClass="bg-brand-mint"
	>
		{#snippet demo()}<ReasonsDemo />{/snippet}
	</FeaturePanel>
	<FeaturePanel
		title="Keep adding files"
		description="Match the leftovers against a third file, then a fourth. Every result can feed the next match."
		colorClass="bg-brand-coral"
	>
		{#snippet demo()}<ChainDemo />{/snippet}
	</FeaturePanel>
</ul>
