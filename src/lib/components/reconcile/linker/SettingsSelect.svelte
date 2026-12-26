<script lang="ts">
	import { SETTINGS_FIELD_CLASS } from './settingsFieldStyles';

	type SettingsSelectProps = {
		fieldLabel: string;
		optionLabels: Record<string, string>;
		value: string;
		onValueChosen: (chosenValue: string) => boolean;
	};

	let { fieldLabel, optionLabels, value, onValueChosen }: SettingsSelectProps = $props();
</script>

<label class="block text-xs text-gray-400">
	{fieldLabel}
	<select
		class={SETTINGS_FIELD_CLASS}
		{value}
		onchange={(changeEvent) => onValueChosen(changeEvent.currentTarget.value)}
	>
		{#each Object.entries(optionLabels) as [optionValue, optionLabel] (optionValue)}
			<option value={optionValue}>{optionLabel}</option>
		{/each}
	</select>
</label>
