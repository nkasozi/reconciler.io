<script lang="ts">
	import type { MatchPlan } from '$lib/engine/types';
	import { setLeftoverDateWindow, setLeftoverPairing } from './leftoverPairing';

	type LeftoverPairingProps = {
		plan: MatchPlan;
		onPlanChanged: (updatedPlan: MatchPlan) => boolean;
	};
	type InputChangeEvent = Event & { currentTarget: HTMLInputElement };

	const LONGEST_DATE_WINDOW_IN_DAYS = 60;

	let { plan, onPlanChanged }: LeftoverPairingProps = $props();

	function changeEnabled(changeEvent: InputChangeEvent): boolean {
		return onPlanChanged(setLeftoverPairing(plan, changeEvent.currentTarget.checked));
	}

	function changeDateWindow(changeEvent: InputChangeEvent): boolean {
		return onPlanChanged(setLeftoverDateWindow(plan, changeEvent.currentTarget.value));
	}
</script>

<label
	class="rounded-card flex items-center justify-center gap-3 bg-gray-800 p-3 text-sm text-gray-200"
>
	<input
		type="checkbox"
		class="rounded-control border-gray-600 bg-gray-900 text-green-500 focus:ring-green-500"
		checked={plan.fallbackMatching.isEnabled}
		onchange={changeEnabled}
	/>
	<span>
		Pair what's left by <strong>same amount</strong> within
		<input
			type="number"
			min="0"
			max={LONGEST_DATE_WINDOW_IN_DAYS}
			aria-label="Days apart"
			class="rounded-control mx-1 inline w-16 border-gray-600 bg-gray-900 px-2 py-0.5 text-sm text-white"
			value={plan.fallbackMatching.dateWindowDays}
			onchange={changeDateWindow}
		/>
		days, and ask me to check them.
	</span>
</label>
