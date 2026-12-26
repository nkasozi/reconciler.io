<script lang="ts">
	import LitStatement from '../shared/LitStatement.svelte';
	import { highlightedPhrase, plainWords } from '../shared/litWords';

	const PROBLEM_WORDS = [
		...plainWords('Somewhere in four thousand rows there is'),
		highlightedPhrase('one swapped digit,', 'bg-brand-orange'),
		highlightedPhrase('one missing deposit', 'bg-brand-coral'),
		...plainWords('and'),
		highlightedPhrase('one payment', 'bg-brand-cyan'),
		highlightedPhrase('entered twice.', 'bg-brand-cyan'),
		...plainWords('You could spend the whole evening looking. Or you could drop in'),
		highlightedPhrase('two files.', 'bg-brand-mint')
	];
</script>

<LitStatement words={PROBLEM_WORDS} />
