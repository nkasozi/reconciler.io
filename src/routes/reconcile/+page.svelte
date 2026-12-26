<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { createBrowserAdapters } from '$lib/adapters/browserAdapters';
	import ReconciliationWorkspace from '$lib/components/reconcile/ReconciliationWorkspace.svelte';
	import type { MatchingEngineGateway } from '$lib/ports/matchingEngine';

	const browserAdapters = createBrowserAdapters();
	let matchingEngine: MatchingEngineGateway | null = null;

	onMount(() => {
		matchingEngine = browserAdapters.startMatchingEngine();
	});
	onDestroy(() => matchingEngine?.terminate());
</script>

<svelte:head>
	<title>Reconcile files · Reconciler</title>
	<meta
		name="description"
		content="Drop two or more files and see every row that disagrees, and why. Nothing leaves your device."
	/>
</svelte:head>

<div data-goes-still>
	<ReconciliationWorkspace
		getMatchingEngine={() => matchingEngine}
		documentPreparer={browserAdapters.documentPreparer}
		repository={browserAdapters.reconciliationRepository}
	/>
</div>
