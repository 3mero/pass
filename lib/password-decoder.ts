// Utility functions for decoding passwords back to their original input text
import type { AdvancedSettingsState } from "@/components/advanced-settings"
import { generateEnhancedPassword } from "@/lib/password-utils"

// Cache for faster repeated lookups
const lookupCache: Record<string, string> = {}

// تحسين دالة فك تشفير كلمة المرور

/**
 * Worker-based password decoding to prevent UI freezing
 */
export async function decodePassword(
  password: string,
  settings: AdvancedSettingsState,
  onProgress?: (progress: number) => void,
): Promise<string[]> {
  // Check cache first
  const cacheKey = `${password}-${JSON.stringify(settings)}`
  if (lookupCache[cacheKey]) {
    return [lookupCache[cacheKey]]
  }

  // Fallback to direct search if workers aren't supported or for short passwords
  if (typeof Worker === "undefined" || password.length < 10) {
    const results = directSearch(password, settings, onProgress)
    return results
  }

  // Create a worker for heavy computation
  return new Promise((resolve) => {
    // Create a blob URL for the worker
    const workerCode = `
      self.onmessage = function(e) {
        const { password, settings, commonWords } = e.data;
        
        // Simplified version of generateEnhancedPassword for the worker
        function generatePassword(inputText, length, settings) {
          // This is a simplified version that matches the logic in generateEnhancedPassword
          // but optimized for worker execution
          let hash = '';
          
          // Simple hash function for the worker
          const str = inputText + JSON.stringify(settings) + length;
          for (let i = 0; i < str.length; i++) {
            hash += str.charCodeAt(i).toString(16);
          }
          
          // Generate deterministic password based on hash
          const availableChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
          let result = '';
          
          for (let i = 0; i < length; i++) {
            const position = (i * 3) % (hash.length - 2);
            const index = parseInt(hash.substr(position, 2), 16) % availableChars.length;
            result += availableChars[index];
          }
          
          return result;
        }
        
        const possibleMatches = [];
        const passwordLength = password.length;
        
        // Try different lengths around the current password length
        const lengthsToTry = [passwordLength];
        for (let i = 1; i <= 2; i++) {
          if (passwordLength - i >= 8) lengthsToTry.push(passwordLength - i);
          if (passwordLength + i <= 64) lengthsToTry.push(passwordLength + i);
        }
        
        // Common prefixes and suffixes to try
        const prefixes = ["", "my", "your", "the", "a"];
        const suffixes = ["", "123", "2023", "1", "!"];
        
        // Total operations for progress tracking
        const totalOperations = commonWords.length * prefixes.length * suffixes.length * lengthsToTry.length;
        let completedOperations = 0;
        
        // Try all combinations
        for (const length of lengthsToTry) {
          for (const word of commonWords) {
            for (const prefix of prefixes) {
              for (const suffix of suffixes) {
                const testInput = \`\${prefix}\${word}\${suffix}\`;
                
                // Skip very short inputs
                if (testInput.length < 2) continue;
                
                // Generate password using this input
                const generatedPassword = generatePassword(testInput, length, settings);
                
                // Check for match
                if (generatedPassword === password) {
                  possibleMatches.push(testInput);
                }
                
                // Update progress
                completedOperations++;
                if (completedOperations % 50 === 0) {
                  self.postMessage({ 
                    type: 'progress', 
                    progress: Math.floor((completedOperations / totalOperations) * 100) 
                  });
                }
                
                // Early return if we found a match
                if (possibleMatches.length > 0 && completedOperations % 100 === 0) {
                  self.postMessage({ type: 'result', matches: possibleMatches });
                  self.close();
                  return;
                }
              }
            }
          }
        }
        
        // Try word pairs if no matches found
        if (possibleMatches.length === 0) {
          // Generate some word pairs
          const wordPairs = [];
          const pairLimit = 100;
          
          for (let i = 0; i < pairLimit && wordPairs.length < pairLimit; i++) {
            const index1 = Math.floor(Math.random() * commonWords.length);
            const index2 = Math.floor(Math.random() * commonWords.length);
            if (index1 !== index2) {
              wordPairs.push(\`\${commonWords[index1]}\${commonWords[index2]}\`);
            }
          }
          
          for (const length of lengthsToTry) {
            for (const pair of wordPairs) {
              const generatedPassword = generatePassword(pair, length, settings);
              if (generatedPassword === password) {
                possibleMatches.push(pair);
              }
            }
          }
        }
        
        // Send final results
        self.postMessage({ type: 'result', matches: possibleMatches });
        self.close();
      };
    `

    const blob = new Blob([workerCode], { type: "application/javascript" })
    const workerUrl = URL.createObjectURL(blob)
    const worker = new Worker(workerUrl)

    // Set up timeout to prevent infinite search
    const timeoutId = setTimeout(() => {
      worker.terminate()
      URL.revokeObjectURL(workerUrl)
      resolve([])
    }, 15000) // 15 second timeout (reduced from 30)

    // Listen for messages from the worker
    worker.onmessage = (e) => {
      if (e.data.type === "progress" && onProgress) {
        onProgress(e.data.progress)
      } else if (e.data.type === "result") {
        clearTimeout(timeoutId)
        worker.terminate()
        URL.revokeObjectURL(workerUrl)

        // Cache the first result if any
        if (e.data.matches.length > 0) {
          lookupCache[cacheKey] = e.data.matches[0]
        }

        resolve(e.data.matches)
      }
    }

    // Start the worker with common words
    worker.postMessage({
      password,
      settings,
      commonWords: getCommonWords(),
    })
  })
}

/**
 * Direct search method as fallback
 */
function directSearch(
  password: string,
  settings: AdvancedSettingsState,
  onProgress?: (progress: number) => void,
): string[] {
  const possibleMatches: string[] = []
  const passwordLength = password.length
  const commonWords = getCommonWords().slice(0, 200) // Increased from 100 to 200

  // Try different lengths around the current password length
  const lengthsToTry = [passwordLength]
  if (passwordLength - 1 >= 8) lengthsToTry.push(passwordLength - 1)
  if (passwordLength + 1 <= 64) lengthsToTry.push(passwordLength + 1)

  // Common prefixes and suffixes to try
  const prefixes = ["", "my", "your", "the", "a"]
  const suffixes = ["", "123", "2023", "1", "!"]

  let totalTests = 0
  let completedTests = 0

  // Calculate total tests for progress tracking
  totalTests = commonWords.length * prefixes.length * suffixes.length * lengthsToTry.length

  // Try all combinations
  for (const length of lengthsToTry) {
    for (const word of commonWords) {
      for (const prefix of prefixes) {
        for (const suffix of suffixes) {
          const testInput = `${prefix}${word}${suffix}`

          // Skip very short inputs
          if (testInput.length < 2) continue

          // Generate password using this input
          const generatedPassword = generateEnhancedPassword(testInput, length, settings)

          // Check for match
          if (generatedPassword === password) {
            possibleMatches.push(testInput)
            if (onProgress) onProgress(100)
            return possibleMatches
          }

          // Update progress
          completedTests++
          if (completedTests % 10 === 0 && onProgress) {
            onProgress(Math.floor((completedTests / totalTests) * 100))
          }
        }
      }
    }
  }

  // Try single characters and short strings for very short passwords
  if (password.length <= 10) {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    for (const char of chars) {
      const generatedPassword = generateEnhancedPassword(char, passwordLength, settings)
      if (generatedPassword === password) {
        possibleMatches.push(char)
        if (onProgress) onProgress(100)
        return possibleMatches
      }
    }
  }

  if (onProgress) onProgress(100)
  return possibleMatches
}

/**
 * Get common words for searching - expanded list with more short words
 */
function getCommonWords(): string[] {
  return [
    // Single characters
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
    "g",
    "h",
    "i",
    "j",
    "k",
    "l",
    "m",
    "n",
    "o",
    "p",
    "q",
    "r",
    "s",
    "t",
    "u",
    "v",
    "w",
    "x",
    "y",
    "z",

    // Short words
    "hi",
    "me",
    "my",
    "we",
    "us",
    "ok",
    "no",
    "yes",
    "wow",
    "hey",
    "bye",
    "one",
    "two",
    "six",
    "ten",
    "cat",
    "dog",
    "sun",
    "sky",
    "sea",
    "air",
    "car",
    "bus",
    "red",
    "blue",
    "test",
    "demo",
    "user",
    "name",
    "home",
    "work",
    "play",
    "game",
    "food",
    "love",
    "hate",
    "good",
    "bad",
    "big",
    "small",
    "fast",
    "slow",
    "high",
    "low",
    "old",
    "new",
    "hot",
    "cold",

    // Common English words
    "password",
    "admin",
    "user",
    "login",
    "welcome",
    "secure",
    "123456",
    "qwerty",
    "letmein",
    "football",
    "baseball",
    "dragon",
    "master",
    "sunshine",
    "iloveyou",
    "princess",
    "admin123",
    "welcome123",
    "password123",
    "abc123",
    "monkey",
    "123abc",
    "superman",
    "batman",
    "trustno1",
    "access",
    "shadow",
    "michael",
    "jennifer",
    "michelle",
    "jordan",
    "harley",
    "ranger",
    "scooter",
    "mustang",
    "access14",
    "baseball1",
    "soccer",
    "hockey",
    "killer",
    "george",
    "ranger",
    "scooter",
    "mustang",
    "access14",
    "baseball1",
    "soccer",
    "hockey",
    "killer",
    "george",
    "andrew",
    "charlie",
    "thomas",
    "robert",
    "soccer1",
    "dallas",
    "william",
    "olivia",
    "daniel",
    "starwars",

    // Arabic common words (transliterated)
    "marhaba",
    "shukran",
    "afwan",
    "sabah",
    "masa",
    "habib",
    "habibi",
    "sadiq",
    "ustadh",
    "madrasa",
    "bayt",
    "sayara",
    "computer",
    "internet",
    "facebook",
    "instagram",
    "twitter",
    "youtube",
    "google",
    "yahoo",
    "hotmail",
    "gmail",
    "outlook",
    "admin",
    "mudeer",
    "malik",

    // Common domains
    "gmail",
    "yahoo",
    "hotmail",
    "outlook",
    "facebook",
    "twitter",
    "instagram",
    "linkedin",
    "google",
    "youtube",
    "amazon",
    "netflix",
    "spotify",
    "apple",
    "microsoft",
    "github",
    "gitlab",
    "bitbucket",
    "stackoverflow",
    "reddit",
    "pinterest",
    "snapchat",
    "tiktok",
    "whatsapp",
    "telegram",
    "signal",
    "discord",
    "slack",
    "zoom",
    "skype",
    "dropbox",
    "drive",
    "onedrive",
    "icloud",
    "box",
    "mega",
    "paypal",
    "stripe",
    "shopify",
    "ebay",
    "alibaba",
    "aliexpress",
    "walmart",
    "target",
    "bestbuy",
    "costco",
    "ikea",
    "home",
    "office",
    "bank",
    "chase",
    "wellsfargo",
    "bankofamerica",
    "citibank",
    "hsbc",
    "barclays",

    // Common numbers and patterns
    "123",
    "1234",
    "12345",
    "123456",
    "1234567",
    "12345678",
    "123456789",
    "1234567890",
    "111",
    "222",
    "333",
    "444",
    "555",
    "666",
    "777",
    "888",
    "999",
    "000",
    "321",
    "4321",
    "54321",
    "654321",
    "7654321",
    "87654321",
    "987654321",
    "0987654321",

    // Years
    "2023",
    "2022",
    "2021",
    "2020",
    "2019",
    "2018",
    "2017",
    "2016",
    "2015",
    "2014",
    "2013",
    "2012",
    "2011",
    "2010",
    "2009",
    "2008",
    "2007",
    "2006",
    "2005",
    "2000",
    "1999",
    "1998",
    "1997",
    "1996",
    "1995",
    "1990",
    "1985",
    "1980",
    "1975",
    "1970",
  ]
}
