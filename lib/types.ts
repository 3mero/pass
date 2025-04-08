export type Language = "en" | "ar"

export interface TranslationStrings {
  mainTitle: string
  subtitle: string
  instructionText: string
  inputPlaceholder: string
  inputTooltip: string
  lengthLabel: string
  characters: string
  generateButton: string
  generatingButton: string
  advancedSettings: string
  yourPassword: string
  secure: string
  copyButton: string
  saveButton: string
  downloadButton: string
  shareButton: string
  copiedMessage: string
  passwordGeneratedMessage: string
  savedToPasswordManager: string
  passwordManagerError: string
  passwordManagerNotSupported: string
  downloadedMessage: string
  aboutButton: string
  aboutTitle: string
  aboutText: string
  recoveryBox: string
  recoveryWarning: string
  copyRecoveryButton: string
  recoveryContentInput: string
  recoveryContentLength: string
  recoveryContentSettings: string
  toggleTheme: string
  toggleLanguage: string
  errorTitle: string
  successTitle: string
  emptyInputError: string
  invalidLengthError: string
  generalError: string
  footerText: string
  passwordLabel: string
  generatedFrom: string
  generatedOn: string
  copyTooltip: string
  saveTooltip: string
  downloadTooltip: string
  recoverText: string
  recoverTooltip: string
  clearStorageButton: string
  clearStorageTitle: string
  clearStorageDescription: string
  clearStorageSuccess: string
  deletingText: string
  deleteAllText: string
}

export interface AdvancedSettingsState {
  includeUppercase: boolean
  includeLowercase: boolean
  includeNumbers: boolean
  includeSymbols: boolean
  avoidSimilarChars: boolean
  avoidAmbiguousChars: boolean
  useSpecialAlgorithm: boolean
  customSymbols: string
}
