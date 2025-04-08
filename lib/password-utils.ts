import { createHash, randomBytes } from "crypto"
import type { AdvancedSettingsState } from "@/components/advanced-settings"

// Complex hash function using multiple algorithms
export function complexHash(str: string, salt = ""): string {
  // First pass: SHA-256
  const sha256 = createHash("sha256")
    .update(str + salt)
    .digest("hex")

  // Second pass: SHA-512
  const sha512 = createHash("sha512").update(sha256).digest("hex")

  // Third pass: BLAKE2b-512 (simulated with SHA-512 since we don't have BLAKE2b in browser)
  const blake2b = createHash("sha512")
    .update(sha512 + str)
    .digest("hex")

  // Combine all hashes for maximum entropy
  return sha256.substring(0, 16) + sha512.substring(16, 32) + blake2b.substring(32, 64)
}

// Generate cryptographically secure random bytes
function secureRandomBytes(length: number): Uint8Array {
  if (typeof window !== "undefined" && window.crypto) {
    return window.crypto.getRandomValues(new Uint8Array(length))
  }
  // Fallback for non-browser environments
  return randomBytes(length)
}

// Convert bytes to hex string
function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

// Enhanced password generation with advanced security features
export function generateEnhancedPassword(
  inputText: string,
  passwordLength: number,
  settings: AdvancedSettingsState,
  additionalEntropy: Record<string, any> = {},
): string {
  // We'll ignore timestamp and other changing values to ensure deterministic output
  // Instead, we'll use a fixed salt based on the input and settings
  const settingsString = JSON.stringify({
    length: passwordLength,
    includeUppercase: settings.includeUppercase,
    includeLowercase: settings.includeLowercase,
    includeNumbers: settings.includeNumbers,
    includeSymbols: settings.includeSymbols,
    avoidSimilarChars: settings.avoidSimilarChars,
    avoidAmbiguousChars: settings.avoidAmbiguousChars,
    useSpecialAlgorithm: settings.useSpecialAlgorithm,
    customSymbols: settings.customSymbols,
  })

  const salt = `fixed-salt-${settingsString}`

  // Generate multiple hashes with different algorithms and salts
  const primaryHash = complexHash(inputText, salt)
  const secondaryHash = complexHash(inputText + passwordLength, salt + "secondary")
  const tertiaryHash = complexHash(secondaryHash + primaryHash, salt + "tertiary")

  // Combine all sources of entropy - NO random entropy to ensure deterministic results
  const combinedEntropy = primaryHash + secondaryHash + tertiaryHash

  // Define character sets based on options
  const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  const lowercaseChars = "abcdefghijklmnopqrstuvwxyz"
  const numberChars = "0123456789"
  const symbolChars = settings.customSymbols || "!@#$%^&*()_+-=[]{}|;:,.<>?"

  // Filter out similar characters if needed
  const filteredUppercase = settings.avoidSimilarChars ? uppercaseChars.replace(/[O]/g, "") : uppercaseChars

  const filteredLowercase = settings.avoidSimilarChars ? lowercaseChars.replace(/[l]/g, "") : lowercaseChars

  const filteredNumbers = settings.avoidSimilarChars ? numberChars.replace(/[01]/g, "") : numberChars

  const filteredSymbols = settings.avoidAmbiguousChars
    ? symbolChars.replace(/[{}[\]$$$$/\\'"`~,;:.<>]/g, "")
    : symbolChars

  // Build available character set based on options
  let availableChars = ""
  if (settings.includeUppercase) availableChars += filteredUppercase
  if (settings.includeLowercase) availableChars += filteredLowercase
  if (settings.includeNumbers) availableChars += filteredNumbers
  if (settings.includeSymbols) availableChars += filteredSymbols

  // If no character sets are selected, use all (safety fallback)
  if (availableChars.length === 0) {
    availableChars = filteredUppercase + filteredLowercase + filteredNumbers + filteredSymbols
  }

  // Generate initial password
  let password = ""
  let remainingLength = passwordLength

  // Ensure we have at least one character from each required set
  if (settings.includeUppercase && remainingLength > 0) {
    const index = Number.parseInt(combinedEntropy.substr(0, 8), 16) % filteredUppercase.length
    password += filteredUppercase[index]
    remainingLength--
  }

  if (settings.includeLowercase && remainingLength > 0) {
    const index = Number.parseInt(combinedEntropy.substr(8, 8), 16) % filteredLowercase.length
    password += filteredLowercase[index]
    remainingLength--
  }

  if (settings.includeNumbers && remainingLength > 0) {
    const index = Number.parseInt(combinedEntropy.substr(16, 8), 16) % filteredNumbers.length
    password += filteredNumbers[index]
    remainingLength--
  }

  if (settings.includeSymbols && remainingLength > 0) {
    const index = Number.parseInt(combinedEntropy.substr(24, 8), 16) % filteredSymbols.length
    password += filteredSymbols[index]
    remainingLength--
  }

  // Fill the rest of the password with characters from the available set
  for (let i = 0; i < remainingLength; i++) {
    const position = (i * 2) % (combinedEntropy.length - 8)
    const entropyChunk = combinedEntropy.substr(position, 8)
    const index = Number.parseInt(entropyChunk, 16) % availableChars.length
    password += availableChars[index]
  }

  // Apply special algorithm if enabled (Durstenfeld shuffle algorithm)
  if (settings.useSpecialAlgorithm) {
    const passwordArray = password.split("")

    // Create a deterministic shuffle
    for (let i = passwordArray.length - 1; i > 0; i--) {
      const entropyPosition = (i * 3) % (combinedEntropy.length - 8)
      const shuffleEntropy = combinedEntropy.substr(entropyPosition, 8)
      const j = Number.parseInt(shuffleEntropy, 16) % (i + 1)

      // Swap elements
      ;[passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]]
    }

    password = passwordArray.join("")
  }

  // Final check to ensure no repeating characters next to each other
  let finalPassword = ""
  for (let i = 0; i < password.length; i++) {
    const currentChar = password[i]

    // If this character is the same as the previous one, replace it
    if (i > 0 && currentChar === finalPassword[finalPassword.length - 1]) {
      // Find a replacement character
      const entropyPosition = (i * 5) % (combinedEntropy.length - 8)
      const replacementEntropy = combinedEntropy.substr(entropyPosition, 8)
      const replacementIndex = Number.parseInt(replacementEntropy, 16) % availableChars.length

      // Make sure the replacement is different
      let replacementChar = availableChars[replacementIndex]
      while (replacementChar === currentChar) {
        replacementChar = availableChars[(replacementIndex + 1) % availableChars.length]
      }

      finalPassword += replacementChar
    } else {
      finalPassword += currentChar
    }
  }

  return finalPassword
}
