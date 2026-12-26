/** A run of text and where it sits on its page, measured from the page's top left corner. */
export type PositionedWord = {
	text: string;
	left: number;
	right: number;
	top: number;
	bottom: number;
	pageNumber: number;
};
