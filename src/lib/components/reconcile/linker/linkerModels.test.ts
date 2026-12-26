import { describe, expect, it } from 'vitest';
import { buildRule } from '$lib/engine/planning/fieldRules';
import type { TableOverview } from '$lib/ports/matchingEngine';
import {
	chooseChipAppearance,
	isPromisingScore,
	readColumnRole,
	readSampleValue,
	type ChipSituation
} from './columnChipModel';
import { findLiftedColumn, resolveLinkEndpoints } from './linkDragModel';
import type { ScreenPoint } from './linkGeometry';
import { buildColumnKey, parseColumnKey, type LinkerColumn, type LinkView } from './linkerModel';
import { readLinkerShortcut } from './linkerShortcuts';

const LINK: LinkView = {
	ruleId: 'amount',
	role: 'check',
	leftValue: 'column:1',
	rightValue: 'column:2',
	rule: buildRule(
		'amount',
		'amount',
		{ sourceKind: 'column', columnIndex: 1 },
		{ sourceKind: 'column', columnIndex: 2 }
	)
};
const LEFT_COLUMN: LinkerColumn = { side: 'left', encodedValue: 'column:1' };
const RIGHT_COLUMN: LinkerColumn = { side: 'right', encodedValue: 'column:2' };

describe('the lifted column', () => {
	it('is the armed chip when there is one', () => {
		expect(findLiftedColumn(RIGHT_COLUMN, null, [LINK])).toEqual(RIGHT_COLUMN);
	});

	it('is the fixed end of a link whose other end is moving', () => {
		const findFixedEnd = (movingSide: 'left' | 'right'): LinkerColumn | null =>
			findLiftedColumn(null, { ruleId: 'amount', movingSide }, [LINK]);
		expect(findFixedEnd('left')).toEqual(RIGHT_COLUMN);
		expect(findFixedEnd('right')).toEqual(LEFT_COLUMN);
	});

	it('is nothing at rest, or when the moving link is gone', () => {
		expect(findLiftedColumn(null, null, [LINK])).toBeNull();
		expect(findLiftedColumn(null, { ruleId: 'gone', movingSide: 'left' }, [LINK])).toBeNull();
	});

	it('survives being turned into a key and back', () => {
		expect(parseColumnKey(buildColumnKey(LEFT_COLUMN))).toEqual(LEFT_COLUMN);
	});
});

describe('where a link is drawn', () => {
	const findAnchor = ({ side }: LinkerColumn): ScreenPoint =>
		side === 'left' ? { x: 0, y: 0 } : { x: 100, y: 0 };
	const pointerPoint = { x: 40, y: 60 };

	it('joins the two chips', () => {
		expect(resolveLinkEndpoints(LINK, null, findAnchor)).toEqual({
			startPoint: { x: 0, y: 0 },
			endPoint: { x: 100, y: 0 }
		});
	});

	it('follows the pointer at the end being dragged', () => {
		const draggedEnd = { ruleId: 'amount', movingSide: 'right' as const, point: pointerPoint };
		expect(resolveLinkEndpoints(LINK, draggedEnd, findAnchor)).toEqual({
			startPoint: { x: 0, y: 0 },
			endPoint: pointerPoint
		});
	});

	it('is not drawn before its chips are measured', () => {
		expect(resolveLinkEndpoints(LINK, null, () => null)).toBeNull();
	});
});

describe('how a chip looks', () => {
	const RESTING: ChipSituation = {
		isArmed: false,
		isTargetHighlighted: false,
		isPromisingPartner: false,
		linkRoles: []
	};

	it.each([
		['unlinked', {}],
		['checked', { linkRoles: ['check'] }],
		['paired', { linkRoles: ['check', 'pair'] }],
		['possible_target', { linkRoles: ['pair'], isTargetHighlighted: true }],
		['promising_target', { isTargetHighlighted: true, isPromisingPartner: true }],
		['armed', { isArmed: true, isTargetHighlighted: true, isPromisingPartner: true }]
	] as [string, Partial<ChipSituation>][])('is %s for %o', (appearance, situation) => {
		expect(chooseChipAppearance({ ...RESTING, ...situation })).toBe(appearance);
	});

	it('calls a partner promising from 20 percent', () => {
		expect([null, 19, 20].map(isPromisingScore)).toEqual([false, false, true]);
	});

	it('shows the first value that is not blank, and the role of the column', () => {
		const overview: TableOverview = {
			fileName: 'ledger.csv',
			sheetName: null,
			rowCount: 2,
			columnNames: ['Ref', 'Empty'],
			columnRoles: ['reference', 'other'],
			previewRows: [
				[' ', ''],
				[' A1', '']
			],
			skippedRowCount: 0,
			detectedSystemName: null,
			dateOrder: 'day_first'
		};
		expect(readSampleValue(overview, 'column:0')).toBe(' A1');
		expect(readSampleValue(overview, 'column:1')).toBe('');
		expect(readSampleValue(overview, 'net:0:1')).toBe('combined amount');
		expect(readColumnRole(overview, 'column:0')).toBe('reference');
		expect(readColumnRole(overview, 'net:0:1')).toBe('amount');
	});
});

describe('linker shortcuts', () => {
	function pressKey(key: string, isInTextField = false): KeyboardEvent {
		const target = { closest: () => (isInTextField ? {} : null) };
		return { key, target } as unknown as KeyboardEvent;
	}

	it('dismisses with Escape, even from a text field', () => {
		expect(readLinkerShortcut(pressKey('Escape', true))).toBe('dismiss');
	});

	it('unlinks with either delete key, unless someone is typing', () => {
		expect(readLinkerShortcut(pressKey('Delete'))).toBe('unlink');
		expect(readLinkerShortcut(pressKey('Backspace'))).toBe('unlink');
		expect(readLinkerShortcut(pressKey('Backspace', true))).toBeNull();
	});

	it('ignores every other key', () => {
		expect(readLinkerShortcut(pressKey('a'))).toBeNull();
	});
});
