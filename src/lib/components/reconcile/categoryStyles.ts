import type { ResultCategory } from '$lib/engine/results/resultCategories';

export type CategoryStyle = {
	solidBackgroundClass: string;
	ringColorClass: string;
	textOnSolidClass: string;
	iconText: string;
};

export const CATEGORY_STYLES: Record<ResultCategory, CategoryStyle> = {
	matched: {
		solidBackgroundClass: 'bg-green-500',
		ringColorClass: 'ring-green-500',
		textOnSolidClass: 'text-gray-900',
		iconText: '✓'
	},
	needs_review: {
		solidBackgroundClass: 'bg-orange-400',
		ringColorClass: 'ring-orange-400',
		textOnSolidClass: 'text-gray-900',
		iconText: '≠'
	},
	only_left: {
		solidBackgroundClass: 'bg-blue-500',
		ringColorClass: 'ring-blue-500',
		textOnSolidClass: 'text-gray-900',
		iconText: '←'
	},
	only_right: {
		solidBackgroundClass: 'bg-red-400',
		ringColorClass: 'ring-red-400',
		textOnSolidClass: 'text-gray-900',
		iconText: '→'
	}
};

export const CATEGORY_DISPLAY_ORDER: ResultCategory[] = [
	'only_left',
	'matched',
	'needs_review',
	'only_right'
];
