export function chooseByCount(count: number, singularText: string, pluralText: string): string {
	return count === 1 ? singularText : pluralText;
}
