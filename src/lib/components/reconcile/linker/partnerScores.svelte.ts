import type { ColumnOption } from '$lib/engine/planEditing';
import {
	buildColumnKey,
	findOppositeSide,
	parseColumnKey,
	type LinkerColumn,
	type LinkSide
} from './linkerModel';

export type RequestPartnerScores = (
	side: LinkSide,
	encodedValue: string,
	partnerValues: string[]
) => Promise<number[]>;

export type PartnerScoreDependencies = {
	getLiftedColumn: () => LinkerColumn | null;
	getColumnOptions: (side: LinkSide) => ColumnOption[];
	requestPartnerScores: RequestPartnerScores;
};

/** While a column is lifted, scores how many of its values each column across from it shares. */
export function createPartnerScores(dependencies: PartnerScoreDependencies) {
	let scoreByValue = $state<Record<string, number>>({});

	// The lifted column is a new object on every pointer move, but its key stays the same, so the
	// engine is asked once per lifted column instead of once per move.
	const liftedColumnKey = $derived.by(() => {
		const liftedColumn = dependencies.getLiftedColumn();
		return liftedColumn ? buildColumnKey(liftedColumn) : null;
	});

	$effect(() => {
		scoreByValue = {};
		if (!liftedColumnKey) return;

		const { side, encodedValue } = parseColumnKey(liftedColumnKey);
		const partnerValues = dependencies
			.getColumnOptions(findOppositeSide(side))
			.map((columnOption) => columnOption.optionValue);

		let isStillLifted = true;
		void dependencies
			.requestPartnerScores(side, encodedValue, partnerValues)
			.then((partnerScores) => {
				if (isStillLifted) scoreByValue = pairValuesWithScores(partnerValues, partnerScores);
			})
			.catch((error: unknown) => {
				// Scores are only a hint, so linking carries on without them.
				console.warn('[partnerScores] Could not score the columns', error);
			});
		return () => {
			isStillLifted = false;
		};
	});

	return {
		get scoreByValue() {
			return scoreByValue;
		}
	};
}

function pairValuesWithScores(
	partnerValues: string[],
	partnerScores: number[]
): Record<string, number> {
	return Object.fromEntries(
		partnerValues.map((partnerValue, position) => [partnerValue, partnerScores[position] ?? 0])
	);
}
