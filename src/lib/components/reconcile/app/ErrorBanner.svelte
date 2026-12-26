<script lang="ts">
	import { riseIn } from '../motion';

	type ErrorBannerProps = {
		errorMessage: string;
		onDismissed: () => boolean;
	};

	let { errorMessage, onDismissed }: ErrorBannerProps = $props();
</script>

<div
	class="rounded-card mb-4 flex items-center justify-between gap-3 border-l-4 border-red-400 bg-gray-800 p-4 text-sm text-red-200 shadow-lg"
	role="alert"
	in:riseIn
>
	<span>{errorMessage}</span>
	<button
		type="button"
		class="rounded-control px-2 text-lg hover:bg-gray-700"
		aria-label="Dismiss"
		onclick={onDismissed}
	>
		×
	</button>
</div>
