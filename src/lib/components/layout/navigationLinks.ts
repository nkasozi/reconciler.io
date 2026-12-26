export type NavigationLink = {
	href: string;
	label: string;
};

export const RECONCILE_LINK: NavigationLink = {
	href: '/reconcile',
	label: 'Reconcile files'
};

export const NAVIGATION_LINKS: NavigationLink[] = [
	{ href: '/', label: 'Home' },
	{ href: '/features', label: 'Features' },
	{ href: '/why-reconcile', label: 'Why Reconciler' }
];

export function isCurrentPage(link: NavigationLink, currentPath: string): boolean {
	if (link.href === '/') return currentPath === '/';
	return currentPath === link.href || currentPath.startsWith(`${link.href}/`);
}
