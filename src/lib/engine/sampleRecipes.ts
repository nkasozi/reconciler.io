import {
	AIRTEL_LINES,
	MTN_LINES,
	SHELF_COUNT_LINES,
	SHOP_SALES_LINES,
	SYSTEM_STOCK_LINES
} from './referenceData/sampleShopLines';
import { buildCsvFile, buildSampleFiles, buildThreeWaySampleFiles } from './sampleFiles';

export type SampleRecipe = {
	recipeId: string;
	recipeTitle: string;
	whoItIsFor: string;
	whatToBring: string;
	/** Which files share a side: [['A'], ['B', 'C']] matches the first file against the other two. */
	sideLetters: string[][];
	buildFiles: () => File[];
};

export const SAMPLE_RECIPES: SampleRecipe[] = [
	{
		recipeId: 'bank',
		recipeTitle: 'Books against the bank',
		whoItIsFor: 'Accountants and bookkeepers',
		whatToBring: 'Your ledger export and the bank statement',
		sideLetters: [['A'], ['B']],
		buildFiles: () => {
			const { leftFile, rightFile } = buildSampleFiles();
			return [leftFile, rightFile];
		}
	},
	{
		recipeId: 'till',
		recipeTitle: 'Shop sales against payments',
		whoItIsFor: 'Shop and restaurant managers',
		whatToBring: 'Your sales report and every mobile money or card statement',
		sideLetters: [['A'], ['B', 'C']],
		buildFiles: () => [
			buildCsvFile('Shop sales.csv', SHOP_SALES_LINES),
			buildCsvFile('MTN MoMo payments.csv', MTN_LINES),
			buildCsvFile('Airtel Money payments.csv', AIRTEL_LINES)
		]
	},
	{
		recipeId: 'purchases',
		recipeTitle: 'Ordered, billed, delivered',
		whoItIsFor: 'Buyers and finance teams',
		whatToBring: 'Purchase orders, supplier invoices and delivery notes',
		sideLetters: [['A'], ['B'], ['C']],
		buildFiles: buildThreeWaySampleFiles
	},
	{
		recipeId: 'stock',
		recipeTitle: 'System stock against the shelf',
		whoItIsFor: 'Store and warehouse managers',
		whatToBring: 'The stock list from your system and your count sheet',
		sideLetters: [['A'], ['B']],
		buildFiles: () => [
			buildCsvFile('System stock.csv', SYSTEM_STOCK_LINES),
			buildCsvFile('Shelf count.csv', SHELF_COUNT_LINES)
		]
	}
];

export function findSampleRecipe(recipeId: string): SampleRecipe | undefined {
	return SAMPLE_RECIPES.find((recipe) => recipe.recipeId === recipeId);
}
