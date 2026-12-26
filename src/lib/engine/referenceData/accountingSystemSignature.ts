import type { DateOrder } from '../dateParser';

export type AccountingSystemSignature = {
	systemName: string;
	exportHint: string;
	/** Written the way `normalizeHeaderName` returns them: lower case, spaces only. */
	distinctiveHeaders: string[];
	minimumHeadersToMatch: number;
	/** `null` when the system follows the user's own regional setting. */
	preferredDateOrder: DateOrder | null;
};
