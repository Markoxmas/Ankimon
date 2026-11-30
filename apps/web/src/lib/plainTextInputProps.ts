/** Avoid mobile OS auto-capitalization / autocorrect on language-learning text. */
export const plainTextInputProps = {
  // Safari/iOS ignores "off"; "none" is required for a lowercase keyboard.
  autoCapitalize: 'none',
  autoCorrect: 'off',
  spellCheck: false,
  autoComplete: 'off',
} as const

/** Apply on `<form>` so WebKit inherits disable-capitalize for child fields. */
export const plainTextFormProps = {
  autoCapitalize: 'none',
  autoComplete: 'off',
} as const