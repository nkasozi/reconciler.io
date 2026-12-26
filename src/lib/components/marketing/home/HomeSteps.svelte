<script lang="ts">
	import { scrollProgress } from '../../motion/scrollProgress';
	import { WHILE_PINNED } from '../../motion/scrollMeasurement';
	import GatheringRecord from './GatheringRecord.svelte';
	import { GATHERING_ROWS, stageAt, type GatheringStage } from './gatheringRecords';

	type HomeStep = {
		stage: GatheringStage;
		title: string;
		description: string;
	};

	const STEPS: HomeStep[] = [
		{
			stage: 'drop',
			title: 'Drop',
			description:
				'Excel, CSV, PDF, bank downloads, even a photo of a statement. No tidying up first.'
		},
		{
			stage: 'match',
			title: 'Match',
			description: 'Matching starts by itself. Every row goes looking for its other half.'
		},
		{
			stage: 'chase',
			title: 'Chase',
			description:
				'What is left tells you what was found, what was expected and by how much. Then download the report.'
		}
	];
	const BACKGROUND_CLASSES: Record<GatheringStage, string> = {
		drop: 'bg-brand-coral',
		match: 'bg-brand-cyan',
		chase: 'bg-brand-mint'
	};

	let stage = $state<GatheringStage>('drop');

	function followProgress(progress: number): void {
		stage = stageAt(progress);
	}
</script>

<section
	class="steps relative h-[340vh]"
	aria-label="How it works"
	use:scrollProgress={{ ...WHILE_PINNED, onProgress: followProgress }}
>
	<div
		class="text-brand-ink sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-4 pt-20 text-center transition-colors duration-700 sm:px-6 {BACKGROUND_CLASSES[
			stage
		]}"
	>
		<ol class="relative z-10 grid w-full max-w-3xl">
			{#each STEPS as step (step.stage)}
				<li class="step col-start-1 row-start-1" class:is-current={step.stage === stage}>
					<h2
						class="font-display text-7xl leading-none font-extrabold tracking-[-0.04em] sm:text-9xl"
					>
						{step.title}
					</h2>
					<p class="mx-auto mt-3 max-w-md text-base font-semibold text-balance sm:text-xl">
						{step.description}
					</p>
				</li>
			{/each}
		</ol>

		<ul class="mt-8 w-full max-w-xl space-y-1.5 sm:mt-10 sm:space-y-2" aria-hidden="true">
			{#each GATHERING_ROWS as row (row.reference)}
				<GatheringRecord {row} {stage} />
			{/each}
		</ul>
	</div>
</section>

<style>
	/* Two movements share one scroll: the records gather, then the odd ones step forward. */
	.steps {
		--gathered: clamp(0, (var(--progress, 1) - 0.12) / 0.42, 1);
		--chased: clamp(0, (var(--progress, 1) - 0.62) / 0.16, 1);
	}
	.step {
		opacity: 0;
		transform: translateY(2.5rem) scale(0.9);
		transition:
			transform 0.6s var(--ease-spring),
			opacity 0.25s;
	}
	.step.is-current {
		opacity: 1;
		transform: none;
	}
</style>
