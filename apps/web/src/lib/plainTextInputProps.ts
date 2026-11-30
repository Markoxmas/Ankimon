/** Avoid mobile OS auto-capitalization / autocorrect on language-learning text. */
export const plainTextInputProps = {
  autoCapitalize: 'off',
  autoCorrect: 'off',
  spellCheck: false,
} as const