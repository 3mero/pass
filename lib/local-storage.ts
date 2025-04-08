import { encryptData, decryptData } from "@/lib/crypto-utils"

// Interface for password history items
export interface PasswordHistoryItem {
  id: string
  inputText: string
  passwordLength: number
  timestamp: number
  // The actual password is encrypted
  encryptedPassword: string
  // Advanced settings as JSON string
  advancedSettings?: string
}

// Master encryption key (this would be derived from a user-provided master password in a real app)
const STORAGE_KEY = "password_generator_history"
const MASTER_KEY = "password_generator_master_key"

// Save password to history
export const savePasswordToHistory = async (
  inputText: string,
  passwordLength: number,
  password: string,
  advancedSettings?: any,
): Promise<void> => {
  try {
    // Get existing history
    const history = await getPasswordHistory()

    // Create new history item
    const newItem: PasswordHistoryItem = {
      id: crypto.randomUUID(),
      inputText,
      passwordLength,
      timestamp: Date.now(),
      encryptedPassword: await encryptData(password, MASTER_KEY),
      advancedSettings: advancedSettings ? JSON.stringify(advancedSettings) : undefined,
    }

    // Add to history (limit to 20 items)
    const updatedHistory = [newItem, ...history].slice(0, 20)

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory))
  } catch (error) {
    console.error("Error saving password to history:", error)
  }
}

// Get password history
export const getPasswordHistory = async (): Promise<PasswordHistoryItem[]> => {
  try {
    const historyJson = localStorage.getItem(STORAGE_KEY)
    if (!historyJson) return []

    return JSON.parse(historyJson)
  } catch (error) {
    console.error("Error getting password history:", error)
    return []
  }
}

// Get a specific password from history
export const getPasswordFromHistory = async (id: string): Promise<string | null> => {
  try {
    const history = await getPasswordHistory()
    const item = history.find((item) => item.id === id)

    if (!item) return null

    return await decryptData(item.encryptedPassword, MASTER_KEY)
  } catch (error) {
    console.error("Error getting password from history:", error)
    return null
  }
}

// Delete a password from history
export const deletePasswordFromHistory = async (id: string): Promise<void> => {
  try {
    const history = await getPasswordHistory()
    const updatedHistory = history.filter((item) => item.id !== id)

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory))
  } catch (error) {
    console.error("Error deleting password from history:", error)
  }
}

// Clear all password history
export const clearPasswordHistory = async (): Promise<void> => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Error clearing password history:", error)
  }
}
