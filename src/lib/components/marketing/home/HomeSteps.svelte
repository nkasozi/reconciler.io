<script lang="ts">
	type HomeStep = {
		title: string;
		description: string;
		colorClass: string;
	};

	const STEPS: HomeStep[] = [
		{
			title: 'Drop your files',
			description:
				'Excel, CSV, PDF, bank downloads, even a photo of a statement. No tidying up first.',
			colorClass: 'bg-blue-500 text-white'
		},
		{
			title: 'See every difference',
			description:
				'Matching starts by itself. Each problem says what was found, what was expected and by how much.',
			colorClass: 'bg-orange-400 text-gray-900'
		},
		{
			title: 'Chase what is left',
			description:
				'Drag the leftovers onto another file to explain them, then download the Excel report.',
			colorClass: 'bg-green-500 text-white'
		}
	];
</script>

<section class="mx-auto mt-24 max-w-6xl px-4 text-center sm:mt-32 sm:px-6">
	<h2 class="text-3xl font-black tracking-tight text-balance text-white sm:text-4xl">
		From two files to an answer
	</h2>
	<ol class="mt-10 grid gap-4 md:grid-cols-3">
		{#each STEPS as step, stepPosition (step.title)}
			<li class="rounded-card flex flex-col items-center bg-gray-800 p-7 ring-1 ring-gray-700">
				<span
					class="rounded-control flex h-12 w-12 items-center justify-center text-xl font-black {step.colorClass}"
					aria-hidden="true"
				>
					{stepPosition + 1}
				</span>
				<h3 class="mt-5 text-xl font-extrabold text-white">{step.title}</h3>
				<p class="mt-2 text-balance text-gray-300">{step.description}</p>
			</li>
		{/each}
	</ol>
</section>
