import type { PlanName } from './plans';

export type ComparisonRow = {
	feature: string;
	/** A limit in words, or whether the plan includes the feature at all. */
	valueByPlan: Record<PlanName, string | boolean>;
};

function buildRow(
	feature: string,
	free: string | boolean,
	pro: string | boolean,
	enterprise: string | boolean
): ComparisonRow {
	return {
		feature,
		valueByPlan: {
			Free: free,
			Pro: pro,
			Enterprise: enterprise
		}
	};
}

const COMING_SOON = 'Coming soon';

export const COMPARISON_ROWS: ComparisonRow[] = [
	buildRow('Maximum rows', '100,000', '10,000,000', 'Unlimited'),
	buildRow('File formats', 'All', 'All', 'All, custom coming soon'),
	buildRow('Interactive failure analysis', true, true, true),
	buildRow('Reverse reconciliation', true, true, true),
	buildRow('Advanced reporting', false, true, true),
	buildRow('Duplicate handling', false, true, true),
	buildRow('Results history', false, true, true),
	buildRow('Priority support', false, true, true),
	buildRow('Multiple concurrent reconciliations', false, false, true),
	buildRow('API access', false, false, COMING_SOON),
	buildRow('Advanced configuration options', false, false, COMING_SOON)
];
