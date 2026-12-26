export type GridCellState = 'plain' | 'agrees' | 'differs' | 'unpaired_key';

export type GridCell = {
	cellText: string;
	cellState: GridCellState;
	explanation: string;
};

export type CellMark = {
	columnIndexes: number[];
	cellState: GridCellState;
	explanation: string;
};

/** Short rows are filled with empty cells so that every row is as wide as the table's header. */
export function buildPlainCells(row: string[], columnCount: number): GridCell[] {
	return Array.from({ length: columnCount }, (_, columnIndex) => ({
		cellText: row[columnIndex] ?? '',
		cellState: 'plain',
		explanation: ''
	}));
}

export function applyMarksToCells(cells: GridCell[], marks: CellMark[]): GridCell[] {
	return cells.map((cell, columnIndex) =>
		marks
			.filter((mark) => mark.columnIndexes.includes(columnIndex))
			.reduce((markedCell, mark) => markCell(markedCell, mark), cell)
	);
}

/** Several rules can use one column. A difference always stays visible over any agreement. */
function markCell(cell: GridCell, { cellState, explanation }: CellMark): GridCell {
	if (cell.cellState === 'differs') return cell;

	const isSameKindOfMark = cell.explanation !== '' && cell.cellState === cellState;
	return {
		...cell,
		cellState,
		explanation: isSameKindOfMark ? `${cell.explanation} ${explanation}` : explanation
	};
}
