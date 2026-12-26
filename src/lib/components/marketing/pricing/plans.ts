export type PlanName = 'Free' | 'Pro' | 'Enterprise';

export type Plan = {
	name: PlanName;
	/** In US dollars. Null is free for ever, with no billing period to show. */
	monthlyPrice: number | null;
	summary: string;
	includes: string[];
	/** Promised but not built yet, so the card never presents it as something you get today. */
	comingSoon: string[];
	actionLabel: string;
	actionHref: string;
	colorClass: string;
};

export type PlanPrice = { amount: string; period: string };

const MONTHS_PAID_FOR_IN_A_YEAR = 10;
const PRO_TRIAL_EMAIL = 'mailto:nkasozi@gmail.com?subject=Reconciler%20Pro%20Trial%20Request';
export const SALES_EMAIL = 'mailto:nkasozi@gmail.com?subject=Reconciler%20Enterprise%20Inquiry';

export const PLANS: Plan[] = [
	{
		name: 'Free',
		monthlyPrice: null,
		summary: 'Perfect for occasional reconciliation tasks',
		includes: [
			'Up to 100,000 rows',
			'Basic column mapping',
			'CSV, PDF and Excel support',
			'Basic reconciliation reporting',
			'Reverse reconciliation'
		],
		comingSoon: [],
		actionLabel: 'Get started',
		actionHref: '/reconcile',
		colorClass: 'bg-brand-cyan'
	},
	{
		name: 'Pro',
		monthlyPrice: 3,
		summary: 'For teams that need advanced features',
		includes: [
			'Up to 10,000,000 rows per file',
			'Advanced column mapping',
			'Support for all file formats',
			'Interactive failure analysis',
			'Reverse reconciliation',
			'Duplicate handling in comparison files',
			'Continuous comparison after failures',
			'Results history',
			'Priority email support'
		],
		comingSoon: [],
		actionLabel: 'Start Pro trial',
		actionHref: PRO_TRIAL_EMAIL,
		colorClass: 'bg-brand-orange'
	},
	{
		name: 'Enterprise',
		monthlyPrice: 10,
		summary: 'For organizations with complex reconciliation needs',
		includes: [
			'Unlimited rows and file size',
			'Custom reconciliation rules',
			'Multiple concurrent reconciliations',
			'Dedicated account manager'
		],
		comingSoon: [
			'API access and integrations',
			'Advanced reconciliation analytics',
			'Reconciliation categories with alerts',
			'Advanced configuration options',
			'Multi-user notifications'
		],
		actionLabel: 'Contact sales',
		actionHref: SALES_EMAIL,
		colorClass: 'bg-brand-coral'
	}
];

export function describePrice(plan: Plan, isBilledYearly: boolean): PlanPrice {
	if (plan.monthlyPrice === null) return { amount: '$0', period: 'forever' };
	if (!isBilledYearly) return { amount: `$${plan.monthlyPrice}`, period: 'a month' };

	return { amount: `$${plan.monthlyPrice * MONTHS_PAID_FOR_IN_A_YEAR}`, period: 'a year' };
}
