import type { Question } from '../shared/questions';

export const PRICING_QUESTIONS: Question[] = [
	{
		question: 'Can I upgrade or downgrade my plan at any time?',
		answer:
			"Yes, you can upgrade or downgrade your subscription at any time. When upgrading, you'll get immediate access to the new features. When downgrading, the changes will take effect at the end of your current billing cycle."
	},
	{
		question: 'Is there a money-back guarantee?',
		answer:
			"Yes, we offer a 14-day money-back guarantee for all paid plans. If you're not satisfied with our service within the first 14 days of your subscription, you can request a full refund, no questions asked."
	},
	{
		question: 'Do you offer custom pricing for larger teams?',
		answer:
			'Yes, we offer custom pricing for teams with specific needs. Please contact our sales team to discuss your requirements and get a tailored quote. Enterprise plans can include additional features like reconciliation categories with alerts, multi-user notifications, and advanced configuration options.'
	},
	{
		question: 'Is my data secure?',
		answer:
			'Absolutely. All data processing happens locally in your browser, ensuring maximum privacy. We do not store or transmit your data to our servers. For Enterprise plans with cloud processing, we use industry-standard encryption and security practices.'
	},
	{
		question: 'What are the advanced features in the Pro and Enterprise plans?',
		answer:
			'Pro plans include powerful features like reverse reconciliation, duplicate handling in comparison files, continuous comparison after failures, and results history. Enterprise adds even more capabilities like multiple concurrent reconciliations, reconciliation categories with alerts, advanced configuration options (case sensitivity, whitespace preservation, auto column combining), and multi-user notifications for team collaboration.'
	}
];
