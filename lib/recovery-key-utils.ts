/**
 * Utilities for generating and using recovery keys
 * This implementation is language-independent and works with any interface language
 */

// Constants for encryption
const SALT_LENGTH = 8
const KEY_LENGTH = 32
const SEPARATOR = ":::"
const LENGTH_SEPARATOR = "###"

/**
 * Generate recovery keys from input text
 * Returns a 4-digit PIN and two encrypted keys
 */
export function generateRecoveryKeys(
  inputText: string,
  passwordLength = 20,
  advancedSettings?: any,
): {
  pin: string
  key1: string
  key2: string
} {
  // Generate a 4-digit PIN
  const pin = generatePin()

  // Create two different salts for encryption
  const salt1 = generateRandomString(SALT_LENGTH)
  const salt2 = generateRandomString(SALT_LENGTH)

  // Store the password length with the input text
  // If advanced settings are provided, include them as JSON
  let dataToEncrypt = `${inputText}${LENGTH_SEPARATOR}${passwordLength}`
  if (advancedSettings) {
    dataToEncrypt += `${LENGTH_SEPARATOR}${JSON.stringify(advancedSettings)}`
  }

  // Encrypt with two different salts for redundancy
  const key1 = encryptText(dataToEncrypt, pin, salt1)
  const key2 = encryptText(dataToEncrypt, pin, salt2)

  return {
    pin,
    key1: `pw1=${key1}`,
    key2: `pw2=${key2}`,
  }
}

// Modificar la función encryptText para garantizar consistencia con caracteres árabes
function encryptText(text: string, pin: string, salt: string): string {
  try {
    // Normalize Unicode representation for consistent handling of Arabic text
    const normalizedText = text.normalize("NFC")

    // Convert text to character codes
    const charCodes = Array.from(normalizedText).map((char) => char.charCodeAt(0))

    // Create a simple numeric key from the PIN and salt
    const numericKey = createNumericKey(pin, salt)

    // Apply a simple shift to each character code
    const encryptedCodes = charCodes.map((code, index) => {
      // Use modulo to ensure we stay within valid character range
      return (code + numericKey[index % numericKey.length]) % 65536
    })

    // Convert to hex string for storage
    const hexString = encryptedCodes.map((code) => code.toString(16).padStart(4, "0")).join("")

    // Return salt and encrypted data
    return `${salt}${SEPARATOR}${hexString}`
  } catch (error) {
    console.error("Encryption error:", error)
    return `${salt}${SEPARATOR}ERROR`
  }
}

// Modificar la función decryptText para manejar correctamente caracteres árabes
function decryptText(encryptedText: string, pin: string): string | null {
  try {
    // Extract salt and encrypted data
    const separatorIndex = encryptedText.indexOf(SEPARATOR)
    if (separatorIndex === -1) {
      console.error("Invalid format: separator not found")
      return null
    }

    const salt = encryptedText.substring(0, separatorIndex)
    const hexString = encryptedText.substring(separatorIndex + SEPARATOR.length)

    if (hexString === "ERROR") {
      console.error("Encrypted data contains an error marker")
      return null
    }

    // Create the same numeric key
    const numericKey = createNumericKey(pin, salt)

    // Parse hex string back to character codes
    const encryptedCodes = []
    for (let i = 0; i < hexString.length; i += 4) {
      if (i + 4 <= hexString.length) {
        const hexValue = hexString.substring(i, i + 4)
        const code = Number.parseInt(hexValue, 16)
        encryptedCodes.push(code)
      }
    }

    // Reverse the shift operation
    const decryptedCodes = encryptedCodes.map((code, index) => {
      // Add full range and use modulo to handle negative numbers correctly
      return (code - numericKey[index % numericKey.length] + 65536) % 65536
    })

    // Convert back to string - ensure consistent handling of Unicode characters
    return String.fromCharCode(...decryptedCodes)
  } catch (error) {
    console.error("Decryption error:", error)
    return null
  }
}

/**
 * Create a simple numeric key from PIN and salt
 */
function createNumericKey(pin: string, salt: string): number[] {
  // Combine PIN and salt
  const combined = pin + salt

  // Create a numeric array from the combined string
  const numericKey = Array.from(combined).map((char) => char.charCodeAt(0))

  // Ensure the key is long enough (at least 16 values)
  while (numericKey.length < 16) {
    // Add more values based on existing ones
    for (let i = 0; i < combined.length && numericKey.length < 16; i++) {
      numericKey.push((numericKey[i] * 13) % 256)
    }
  }

  return numericKey
}

// Modificar la función recoverTextFromKeys para normalizar el texto recuperado
export function recoverTextFromKeys(
  pin: string,
  key1: string,
  key2: string,
): { text: string; length: number; advancedSettings?: any } | null {
  try {
    // Validate inputs
    if (!pin || !key1 || !key2) {
      console.error("Missing required inputs")
      return null
    }

    // Clean up keys - ensure consistent handling regardless of interface language
    key1 = key1.trim().replace(/\s+/g, "")
    key2 = key2.trim().replace(/\s+/g, "")

    // Log keys for debugging
    console.log("Processing keys:", { pin, key1, key2 })

    // Remove prefixes if they exist
    key1 = key1.startsWith("pw1=") ? key1.substring(4) : key1
    key2 = key2.startsWith("pw2=") ? key2.substring(4) : key2

    // Try to decrypt using both keys
    let recoveredData = decryptText(key1, pin)

    // If first key fails, try the second key
    if (!recoveredData) {
      recoveredData = decryptText(key2, pin)
    }

    if (!recoveredData) {
      console.error("Both keys failed to decrypt")
      return null
    }

    // Log the recovered data for debugging
    console.log("Raw recovered data:", recoveredData)

    // Normalize Unicode representation to ensure consistent handling of Arabic text
    recoveredData = recoveredData.normalize("NFC")

    // Split the recovered data by the separator
    const parts = recoveredData.split(LENGTH_SEPARATOR)

    // Extract text, length, and possibly advanced settings
    const text = parts[0]
    const lengthStr = parts[1]
    const advancedSettingsStr = parts.length > 2 ? parts[2] : undefined

    // Parse length with validation
    let length = Number.parseInt(lengthStr, 10)
    if (isNaN(length) || length < 8 || length > 64) {
      console.warn(`Invalid length value: ${lengthStr}, using default`)
      length = 20
    }

    // Parse advanced settings if they exist
    let advancedSettings = undefined
    if (advancedSettingsStr) {
      try {
        advancedSettings = JSON.parse(advancedSettingsStr)
        console.log("Recovered advanced settings:", advancedSettings)
      } catch (error) {
        console.warn("Failed to parse advanced settings:", error)
      }
    }

    return { text, length, advancedSettings }
  } catch (error) {
    console.error("Error recovering text:", error)
    return null
  }
}

/**
 * Generate a random 4-digit PIN
 */
function generatePin(): string {
  const pin = Math.floor(1000 + Math.random() * 9000).toString()
  return pin
}

/**
 * Generate a random string of specified length
 */
function generateRandomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let result = ""
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}
