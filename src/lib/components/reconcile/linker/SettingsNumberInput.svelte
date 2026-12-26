<script lang="ts">
	import { SETTINGS_FIELD_CLASS } from './settingsFieldStyles';

	type SettingsNumberInputProps = {
		fieldLabel: string;
		min: number;
		max?: number;
		step: number;
		value: number;
		onValueTyped: (typedValue: string) => boolean;
	};

	let { fieldLabel, min, max, step, value, onValueTyped }: SettingsNumberInputProps = $props();
</script>

<label class="block w-32 text-xs text-gray-400">
	{fieldLabel}
	<input
		type="number"
		{min}
		{max}
		{step}
		class={SETTINGS_FIELD_CLASS}
		{value}
		onchange={(changeEvent) => onValueTyped(changeEvent.currentTarget.value)}
	/>
</label>
