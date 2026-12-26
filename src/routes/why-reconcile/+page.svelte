<script lang="ts">
	import ClosingCall from '$lib/components/marketing/shared/ClosingCall.svelte';
	import LitStatement from '$lib/components/marketing/shared/LitStatement.svelte';
	import { highlightedPhrase, plainWords } from '$lib/components/marketing/shared/litWords';
	import PageHero from '$lib/components/marketing/shared/PageHero.svelte';
	import QuestionList from '$lib/components/marketing/shared/QuestionList.svelte';
	import ByHandRace from '$lib/components/marketing/whyReconcile/ByHandRace.svelte';
	import PeoplePanels from '$lib/components/marketing/whyReconcile/PeoplePanels.svelte';
	import { WHY_QUESTIONS } from '$lib/components/marketing/whyReconcile/whyQuestions';

	const REASON_WORDS = [
		...plainWords('Ticking off rows by hand is'),
		highlightedPhrase('slow,', 'bg-brand-coral'),
		...plainWords('and tired eyes'),
		highlightedPhrase('skip things.', 'bg-brand-orange'),
		...plainWords('Let the computer do the looking, so you can do'),
		highlightedPhrase('the deciding.', 'bg-brand-mint')
	];
</script>

<svelte:head>
	<title>Why Reconciler · Get your evening back</title>
	<meta
		name="description"
		content="Stop ticking rows off by hand. Reconciler matches your files in seconds, on your own device, and explains what is left."
	/>
</svelte:head>

<main>
	<PageHero
		words={['Get', 'your', 'evening', 'back']}
		crookedWord="evening"
		crookedClass="bg-brand-ink text-white"
		description="Reconciling is a job for a computer. Yours is knowing what to do about the answer."
		colorClass="bg-brand-coral"
		shapeFillClasses={['fill-brand-orange', 'fill-brand-cyan']}
	/>
	<LitStatement words={REASON_WORDS} />
	<ByHandRace />
	<PeoplePanels />
	<QuestionList questions={WHY_QUESTIONS} />
	<ClosingCall
		title="Be done before dinner"
		description="Free to use, with nothing to install and nothing to upload."
		secondLink={{ href: '/features', label: 'See what it does' }}
	/>
</main>
