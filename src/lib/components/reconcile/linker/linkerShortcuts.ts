export type LinkerShortcut = 'dismiss' | 'unlink';

const TEXT_FIELD_SELECTOR = 'input,select,textarea';

/** Delete keys belong to a text field while someone types in it, but Escape always dismisses. */
export function readLinkerShortcut(keyboardEvent: KeyboardEvent): LinkerShortcut | null {
	switch (keyboardEvent.key) {
		case 'Escape':
			return 'dismiss';
		case 'Delete':
		case 'Backspace':
			return isTypingInField(keyboardEvent) ? null : 'unlink';
		default:
			return null;
	}
}

function isTypingInField(keyboardEvent: KeyboardEvent): boolean {
	const focusedElement = keyboardEvent.target as Element | null;
	return focusedElement?.closest(TEXT_FIELD_SELECTOR) !== null;
}
