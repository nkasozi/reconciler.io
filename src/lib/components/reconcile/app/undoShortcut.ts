const TEXT_ENTRY_SELECTOR = 'input:not([type=checkbox]), textarea, select';

export type UndoShortcut = 'undo' | 'redo';

/** Returns null while someone is typing, so the browser's own text undo keeps working. */
export function readUndoShortcut(keyboardEvent: KeyboardEvent): UndoShortcut | null {
	const { target, metaKey, ctrlKey, shiftKey, key } = keyboardEvent;
	const isTyping = target instanceof Element && target.closest(TEXT_ENTRY_SELECTOR) !== null;
	const isUndoKey = (metaKey || ctrlKey) && key.toLowerCase() === 'z';
	if (isTyping || !isUndoKey) return null;

	return shiftKey ? 'redo' : 'undo';
}
