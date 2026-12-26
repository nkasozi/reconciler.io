import type { LinkRole } from './linkerModel';

type LinkRoleStyle = {
	strokeClass: string;
	fillClass: string;
	strokeWidth: number;
	badgeText: string;
	/** How long the travelling dot takes to cross, as an SVG duration. */
	flowDuration: string;
};

// Pairing links decide which rows meet, so they are drawn heavier and livelier than checks.
export const LINK_ROLE_STYLES: Record<LinkRole, LinkRoleStyle> = {
	pair: {
		strokeClass: 'stroke-green-500',
		fillClass: 'fill-green-500',
		strokeWidth: 3.5,
		badgeText: '⇄',
		flowDuration: '2.2s'
	},
	check: {
		strokeClass: 'stroke-blue-500',
		fillClass: 'fill-blue-500',
		strokeWidth: 2.5,
		badgeText: '✓',
		flowDuration: '3s'
	}
};
