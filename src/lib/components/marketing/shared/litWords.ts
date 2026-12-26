export type LitWord = { text: string; highlightClass: string };

export function plainWords(sentence: string): LitWord[] {
	return sentence.split(' ').map((text) => ({ text, highlightClass: '' }));
}

/** A short phrase that stays on one line and gets a colour swept behind it. */
export function highlightedPhrase(text: string, highlightClass: string): LitWord {
	return { text, highlightClass };
}
