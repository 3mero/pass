// Utility functions for encryption and decryption of sensitive data

// Generate a secure encryption key from a password
export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const keyMaterial = await window.crypto.subtle.importKey("raw", encoder.encode(password), { name: "PBKDF2" }, false, [
    "deriveBits",
    "deriveKey",
  ])

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 310000, // Increased from 100000 for better security
      hash: "SHA-512", // Upgraded from SHA-256
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  )
}

// Encrypt data
export async function encryptData(data: string, password: string): Promise<string> {
  const encoder = new TextEncoder()
  const salt = window.crypto.getRandomValues(new Uint8Array(16))
  const iv = window.crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt)

  const encryptedData = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      // Add authentication tag length for additional security
      tagLength: 128,
    },
    key,
    encoder.encode(data),
  )

  // Combine salt, iv, and encrypted data into a single array
  const result = new Uint8Array(salt.length + iv.length + encryptedData.byteLength)
  result.set(salt, 0)
  result.set(iv, salt.length)
  result.set(new Uint8Array(encryptedData), salt.length + iv.length)

  // Convert to base64 for storage
  return btoa(String.fromCharCode(...result))
}

// Decrypt data
export async function decryptData(encryptedData: string, password: string): Promise<string> {
  try {
    // Convert from base64
    const data = Uint8Array.from(atob(encryptedData), (c) => c.charCodeAt(0))

    // Extract salt, iv, and encrypted data
    const salt = data.slice(0, 16)
    const iv = data.slice(16, 28)
    const ciphertext = data.slice(28)

    const key = await deriveKey(password, salt)

    const decryptedData = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv,
        // Add authentication tag length for additional security
        tagLength: 128,
      },
      key,
      ciphertext,
    )

    const decoder = new TextDecoder()
    return decoder.decode(decryptedData)
  } catch (error) {
    console.error("Decryption error:", error)
    throw new Error("Decryption failed. Incorrect password or corrupted data.")
  }
}

// Generate a cryptographically secure random password
export function generateRandomPassword(length = 20): string {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?"
  const randomValues = new Uint8Array(length)
  window.crypto.getRandomValues(randomValues)

  let result = ""
  for (let i = 0; i < length; i++) {
    result += charset[randomValues[i] % charset.length]
  }

  return result
}

// Hash a string using SHA-512
export async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(str)
  const hashBuffer = await window.crypto.subtle.digest("SHA-512", data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
}
