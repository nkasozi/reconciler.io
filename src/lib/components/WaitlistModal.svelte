<script lang="ts">
	import { joinWaitlist } from './waitlist';

	type WaitlistModalProps = { isOpen: boolean };

	let { isOpen = $bindable(false) }: WaitlistModalProps = $props();

	const EARLY_ACCESS_BENEFITS = [
		'Advanced data reconciliation tools',
		'Multiple file format support',
		'Smart matching algorithms',
		'Detailed reconciliation reports'
	];
	const FIELD_CLASS =
		'rounded-control mt-1.5 block h-11 w-full border-gray-600 bg-gray-900 px-3 text-white placeholder-gray-400 focus:border-blue-400 focus:ring-blue-400';

	let dialogElement: HTMLDialogElement | undefined = $state();
	let name = $state('');
	let email = $state('');
	let problem = $state('');
	let isSubmitting = $state(false);
	let isJoined = $state(false);

	// The browser's own dialog keeps focus inside, closes on Escape and dims the page.
	$effect(() => {
		if (isOpen) dialogElement?.showModal();
		else dialogElement?.close();
	});

	function forgetEntry(): void {
		isOpen = false;
		isJoined = false;
		problem = '';
	}

	function closeDialog(): void {
		dialogElement?.close();
	}

	function closeWhenBackdropIsPressed(mouseEvent: MouseEvent): void {
		if (mouseEvent.target === dialogElement) closeDialog();
	}

	async function submitEntry(submitEvent: SubmitEvent): Promise<void> {
		submitEvent.preventDefault();
		isSubmitting = true;
		problem = '';

		const outcome = await joinWaitlist({ name, email });
		isSubmitting = false;
		if (!outcome.isJoined) {
			problem = outcome.problem;
			return;
		}

		isJoined = true;
		name = '';
		email = '';
	}
</script>

<dialog
	bind:this={dialogElement}
	onclose={forgetEntry}
	onclick={closeWhenBackdropIsPressed}
	aria-labelledby="waitlist-title"
	class="rounded-card m-auto w-[calc(100%-2rem)] max-w-md bg-gray-800 p-0 text-white shadow-2xl ring-1 ring-gray-600"
>
	<div class="relative p-6 text-center">
		<button
			type="button"
			class="rounded-control absolute top-3 right-3 flex h-10 w-10 items-center justify-center text-xl text-gray-400 transition-colors hover:bg-gray-700 hover:text-white"
			aria-label="Close"
			onclick={closeDialog}
		>
			×
		</button>

		{#if isJoined}
			<h2 id="waitlist-title" class="px-8 text-2xl font-extrabold">You're on the list!</h2>
			<p class="mt-3 text-gray-300">We'll email you as soon as there's news.</p>
			<button
				type="button"
				class="rounded-control mt-6 h-11 w-full bg-orange-400 font-extrabold text-gray-900 transition-colors hover:bg-green-500"
				onclick={closeDialog}
			>
				Done
			</button>
		{:else}
			<h2 id="waitlist-title" class="px-8 text-2xl font-extrabold">Join the waitlist</h2>
			<p class="mt-2 text-balance text-gray-300">
				Get early access and be first to hear what's new.
			</p>

			<form class="mt-6 space-y-4 text-left" onsubmit={submitEntry}>
				<label class="block text-sm font-semibold text-gray-200">
					Name (optional)
					<input
						class={FIELD_CLASS}
						type="text"
						name="name"
						autocomplete="name"
						placeholder="Your full name"
						bind:value={name}
					/>
				</label>
				<label class="block text-sm font-semibold text-gray-200">
					Email address
					<input
						class={FIELD_CLASS}
						type="email"
						name="email"
						autocomplete="email"
						required
						placeholder="your@email.com"
						bind:value={email}
					/>
				</label>
				{#if problem}
					<p class="text-sm font-semibold text-red-300" role="alert">{problem}</p>
				{/if}
				<button
					type="submit"
					disabled={isSubmitting}
					class="rounded-control h-11 w-full bg-orange-400 font-extrabold text-gray-900 transition-colors hover:bg-green-500 disabled:opacity-60"
				>
					{isSubmitting ? 'Joining…' : 'Join the waitlist'}
				</button>
			</form>

			<ul class="mt-6 space-y-2 border-t border-gray-700 pt-5 text-left text-sm text-gray-300">
				{#each EARLY_ACCESS_BENEFITS as benefit (benefit)}
					<li class="flex items-center gap-2.5">
						<span class="font-bold text-green-400" aria-hidden="true">✓</span>
						{benefit}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</dialog>

<style>
	dialog::backdrop {
		background: rgb(14 5 41 / 0.8);
	}
</style>
