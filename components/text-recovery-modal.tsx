"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Copy, Key, Lock, Search, Eye, EyeOff, AlertTriangle, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import { recoverTextFromKeys } from "@/lib/recovery-key-utils"
import { generateEnhancedPassword } from "@/lib/password-utils"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"
import type { AdvancedSettingsState } from "@/components/advanced-settings"

interface TextRecoveryModalProps {
  isOpen: boolean
  onClose: () => void
  lang: Language
  onRecovered: (text: string) => void
}

export function TextRecoveryModal({ isOpen, onClose, lang, onRecovered }: TextRecoveryModalProps) {
  // Forzar el idioma inglés
  lang = "en"
  const { toast } = useToast()
  const t = translations[lang]

  const [pin, setPin] = useState("")
  const [key1, setKey1] = useState("")
  const [key2, setKey2] = useState("")
  const [isRecovering, setIsRecovering] = useState(false)
  const [recoveredText, setRecoveredText] = useState<string | null>(null)
  const [recoveredPassword, setRecoveredPassword] = useState<string | null>(null)
  const [passwordLength, setPasswordLength] = useState<number>(20)
  const [showPassword, setShowPassword] = useState(false)
  const [recoveryError, setRecoveryError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<string | null>(null)

  // Default advanced settings for password generation
  const defaultSettings: AdvancedSettingsState = {
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    avoidSimilarChars: true,
    avoidAmbiguousChars: true,
    useSpecialAlgorithm: true,
    customSymbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  }

  // Implementación completamente nueva para la recuperación
  const handleRecover = () => {
    // Reset previous state
    setRecoveryError(null)
    setDebugInfo(null)
    setRecoveredText(null)
    setRecoveredPassword(null)

    if (!pin || !key1 || !key2) {
      toast({
        title: t.errorTitle,
        description: lang === "en" ? "Please enter all recovery information" : "الرجاء إدخال جميع معلومات الاستعادة",
        variant: "destructive",
      })
      return
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      toast({
        title: t.errorTitle,
        description: lang === "en" ? "PIN must be 4 digits" : "يجب أن يكون الرمز 4 أرقام",
        variant: "destructive",
      })
      return
    }

    setIsRecovering(true)

    // Simulate a slight delay for better UX
    setTimeout(() => {
      try {
        // Ensure keys are properly normalized
        const cleanKey1 = key1.trim().replace(/\s+/g, "")
        const cleanKey2 = key2.trim().replace(/\s+/g, "")

        // Log for debugging
        console.log("Interface language:", lang)
        console.log("Clean keys:", { pin, key1: cleanKey1, key2: cleanKey2 })

        // Try to recover text with provided keys
        const recovered = recoverTextFromKeys(pin, cleanKey1, cleanKey2)

        // Create debug info
        let debug = "Debug Info:\n"
        debug += `Interface Language: ${lang}\n`
        debug += `Document Direction: ${document.dir}\n`
        debug += `PIN: ${pin}\n`
        debug += `Key1 (original): ${key1}\n`
        debug += `Key1 (cleaned): ${cleanKey1}\n`
        debug += `Key2 (original): ${key2}\n`
        debug += `Key2 (cleaned): ${cleanKey2}\n`

        if (recovered) {
          debug += `Recovered text: "${recovered.text}"\n`
          debug += `Recovered length: ${recovered.length}\n`
          debug += `Text char codes: ${Array.from(recovered.text)
            .map((c) => c.charCodeAt(0).toString(16))
            .join(",")}\n`

          // Check if there are advanced settings stored in the recovery data
          if (recovered.advancedSettings) {
            debug += `Recovered advanced settings: ${JSON.stringify(recovered.advancedSettings)}\n`
          }
        } else {
          debug += "Recovery failed: null result\n"
        }

        setDebugInfo(debug)

        if (recovered && recovered.text) {
          const { text, length, advancedSettings } = recovered

          // Verify text has valid characters
          const hasValidChars = /\S/.test(text)
          if (!hasValidChars) {
            throw new Error("Recovered text contains only whitespace or invalid characters")
          }

          setRecoveredText(text)
          setPasswordLength(length)

          // Notify parent component with recovered text
          console.log("Recovered text successfully:", text)
          onRecovered(text)

          // Use recovered advanced settings if available, otherwise use default
          const settingsToUse = advancedSettings || defaultSettings

          // Generate password from recovered text using the correct settings
          try {
            const password = generateEnhancedPassword(text, length, settingsToUse)
            setRecoveredPassword(password)
          } catch (passwordError) {
            console.error("Error generating password from recovered text:", passwordError)
            // Still show recovered text even if password generation fails
          }

          toast({
            title: t.successTitle,
            description: lang === "en" ? "Text recovered successfully" : "تم استعادة النص بنجاح",
          })
        } else {
          setRecoveryError(
            lang === "en"
              ? "Could not recover text. Please check your PIN and keys and try again."
              : "تعذر استعادة النص. يرجى التحقق من الرمز والمفاتيح والمحاولة مرة أخرى.",
          )

          toast({
            title: t.errorTitle,
            description:
              lang === "en"
                ? "Could not recover text. Please check your PIN and keys and try again."
                : "تعذر استعادة النص. يرجى التحقق من الرمز والمفاتيح والمحاولة مرة أخرى.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Recovery error:", error)

        // Show specific error message if available
        const errorMessage = error instanceof Error ? error.message : "Unknown error"

        setRecoveryError(
          lang === "en"
            ? `Error during recovery: ${errorMessage}. Make sure you entered the correct PIN and keys.`
            : `حدث خطأ أثناء الاستعادة: ${errorMessage}. تأكد من إدخال الرمز والمفاتيح الصحيحة.`,
        )

        toast({
          title: t.errorTitle,
          description:
            lang === "en"
              ? "Error during recovery. Make sure you entered the correct PIN and keys."
              : "حدث خطأ أثناء الاستعادة. تأكد من إدخال الرمز والمفاتيح الصحيحة.",
          variant: "destructive",
        })
      } finally {
        setIsRecovering(false)
      }
    }, 1000)
  }

  const handleReset = () => {
    setPin("")
    setKey1("")
    setKey2("")
    setRecoveredText(null)
    setRecoveredPassword(null)
    setShowPassword(false)
    setRecoveryError(null)
    setDebugInfo(null)
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  const copyToClipboard = (text: string, message?: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: t.successTitle,
      description: message || t.copiedMessage,
    })
  }

  // Test function with simple numeric input
  const testRecovery = () => {
    setIsRecovering(true)
    setRecoveryError(null)
    setDebugInfo(null)

    setTimeout(() => {
      try {
        // Test with simple numeric input
        const testText = "123456"
        const testLength = 20

        // Import functions directly to test
        const { generateRecoveryKeys, recoverTextFromKeys } = require("@/lib/recovery-key-utils")

        // Generate keys
        const keys = generateRecoveryKeys(testText, testLength)

        // Try to recover
        const recovered = recoverTextFromKeys(keys.pin, keys.key1, keys.key2)

        // Build debug info
        let debug = "Recovery Test Results:\n"
        debug += `Interface Language: ${lang}\n`
        debug += `Original Text: "${testText}"\n`
        debug += `Original Length: ${testLength}\n`
        debug += `Generated PIN: ${keys.pin}\n`
        debug += `Key1: ${keys.key1}\n`
        debug += `Key2: ${keys.key2}\n`

        if (recovered) {
          debug += `Recovered Text: "${recovered.text}"\n`
          debug += `Recovered Length: ${recovered.length}\n`
          debug += `Recovery Success: ${recovered.text === testText}\n`
          debug += `Text char codes (original): ${Array.from(testText)
            .map((c) => c.charCodeAt(0).toString(16))
            .join(",")}\n`
          debug += `Text char codes (recovered): ${Array.from(recovered.text)
            .map((c) => c.charCodeAt(0).toString(16))
            .join(",")}\n`
        } else {
          debug += "Recovery failed: null result\n"
        }

        setDebugInfo(debug)

        // Try with user's actual input
        if (pin && key1 && key2) {
          const cleanKey1 = key1.trim().replace(/\s+/g, "")
          const cleanKey2 = key2.trim().replace(/\s+/g, "")

          const userRecovered = recoverTextFromKeys(pin, cleanKey1, cleanKey2)
          if (userRecovered) {
            debug += "\nUser Input Recovery:\n"
            debug += `Recovered Text: "${userRecovered.text}"\n`
            debug += `Recovered Length: ${userRecovered.length}\n`
            debug += `Text char codes: ${Array.from(userRecovered.text)
              .map((c) => c.charCodeAt(0).toString(16))
              .join(",")}\n`
          }
        }

        setDebugInfo(debug)

        toast({
          title: "Test Complete",
          description:
            recovered && recovered.text === testText
              ? "Test recovery was successful!"
              : "Test recovery failed. See debug info.",
        })
      } catch (error) {
        console.error("Test error:", error)
        setRecoveryError(`Test error: ${error instanceof Error ? error.message : "Unknown error"}`)
      } finally {
        setIsRecovering(false)
      }
    }, 1000)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{lang === "en" ? "Recover Original Text" : "استعادة النص الأصلي"}</DialogTitle>
          <DialogDescription>
            {lang === "en"
              ? "Enter your recovery PIN and keys to retrieve your original text and password."
              : "أدخل رمز الاستعادة والمفاتيح لاسترجاع النص الأصلي وكلمة المرور."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="flex items-center">
              <Lock className="h-4 w-4 mr-2" />
              {lang === "en" ? "Recovery PIN (4 digits)" : "رمز الاستعادة (4 أرقام)"}
            </Label>
            <Input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, "").substring(0, 4))}
              placeholder="1234"
              maxLength={4}
              className="text-center text-lg font-mono tracking-widest"
              disabled={isRecovering || !!recoveredText}
              dir="ltr" // Forzar LTR para el PIN
            />
          </div>

          <div className="space-y-2">
            <Label className="flex items-center">
              <Key className="h-4 w-4 mr-2" />
              {lang === "en" ? "Recovery Key 1" : "مفتاح الاستعادة 1"}
            </Label>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <Input
                value={key1}
                onChange={(e) => setKey1(e.target.value)}
                placeholder="pw1=..."
                className="font-mono text-sm flex-1"
                disabled={isRecovering || !!recoveredText}
                dir="ltr" // Forzar LTR para las claves
              />
              <Button
                variant="outline"
                size="icon"
                onClick={async () => {
                  try {
                    // Intentar usar la API moderna de portapapeles primero
                    const text = await navigator.clipboard.readText()
                    if (text) {
                      setKey1(text)
                      toast({
                        title: t.successTitle,
                        description: "Key 1 pasted successfully",
                      })
                    }
                  } catch (err) {
                    // Si falla, mostrar un mensaje más útil
                    toast({
                      title: "Clipboard Access Error",
                      description: "Please use Ctrl+V or Cmd+V to paste the key manually",
                      variant: "destructive",
                    })
                  }
                }}
                disabled={isRecovering || !!recoveredText}
                title="Paste from clipboard"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-clipboard-paste"
                >
                  <path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z" />
                  <path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10" />
                  <path d="m17 10 4 4-4 4" />
                </svg>
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center">
              <Key className="h-4 w-4 mr-2" />
              {lang === "en" ? "Recovery Key 2" : "مفتاح الاستعادة 2"}
            </Label>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <Input
                value={key2}
                onChange={(e) => setKey2(e.target.value)}
                placeholder="pw2=..."
                className="font-mono text-sm flex-1"
                disabled={isRecovering || !!recoveredText}
                dir="ltr" // Forzar LTR para las claves
              />
              <Button
                variant="outline"
                size="icon"
                onClick={async () => {
                  try {
                    // Intentar usar la API moderna de portapapeles primero
                    const text = await navigator.clipboard.readText()
                    if (text) {
                      setKey2(text)
                      toast({
                        title: t.successTitle,
                        description: "Key 2 pasted successfully",
                      })
                    }
                  } catch (err) {
                    // Si falla, mostrar un mensaje más útil
                    toast({
                      title: "Clipboard Access Error",
                      description: "Please use Ctrl+V or Cmd+V to paste the key manually",
                      variant: "destructive",
                    })
                  }
                }}
                disabled={isRecovering || !!recoveredText}
                title="Paste from clipboard"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-clipboard-paste"
                >
                  <path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z" />
                  <path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10" />
                  <path d="m17 10 4 4-4 4" />
                </svg>
              </Button>
            </div>
          </div>

          {recoveryError && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-300">{recoveryError}</p>
            </div>
          )}

          {debugInfo && (
            <div className="p-3 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-md">
              <details>
                <summary className="text-sm font-medium cursor-pointer">
                  {lang === "en" ? "Debug Information" : "معلومات التصحيح"}
                </summary>
                <pre className="mt-2 text-xs overflow-auto max-h-32 p-2 bg-gray-100 dark:bg-gray-800 rounded">
                  {debugInfo}
                </pre>
              </details>
            </div>
          )}

          {recoveredText && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              {/* Recovered Text Box */}
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium text-green-800 dark:text-green-300">
                    {lang === "en" ? "Recovered Text" : "النص المستعاد"}
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(recoveredText)}
                    className="h-8 px-2 text-green-700 dark:text-green-300 hover:text-green-800 hover:bg-green-100 dark:hover:bg-green-900/30"
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    {lang === "en" ? "Copy" : "نسخ"}
                  </Button>
                </div>
                <p className="text-green-700 dark:text-green-200 break-all font-mono bg-green-100/50 dark:bg-green-900/20 p-2 rounded">
                  {recoveredText}
                </p>
              </div>

              {/* Recovered Password Box */}
              {recoveredPassword && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium text-blue-800 dark:text-blue-300">
                      {lang === "en" ? "Recovered Password" : "كلمة المرور المستعادة"}
                      <span className="text-xs ml-2">
                        ({passwordLength} {lang === "en" ? "characters" : "حرف"})
                      </span>
                    </h3>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPassword(!showPassword)}
                        className="h-8 w-8 p-0 text-blue-700 dark:text-blue-300"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(recoveredPassword, lang === "en" ? "Password copied!" : "تم نسخ كلمة المرور!")
                        }
                        className="h-8 px-2 text-blue-700 dark:text-blue-300 hover:text-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        {lang === "en" ? "Copy" : "نسخ"}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center border-2 border-blue-200 dark:border-blue-800 rounded-md overflow-hidden bg-blue-100/50 dark:bg-blue-900/20">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={recoveredPassword}
                      readOnly
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 font-mono text-base bg-transparent"
                      dir="ltr"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          {recoveredText ? (
            <>
              <Button variant="outline" onClick={handleReset}>
                {lang === "en" ? "Try Another" : "محاولة أخرى"}
              </Button>
              <Button onClick={handleClose}>{lang === "en" ? "Close" : "إغلاق"}</Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleClose} disabled={isRecovering}>
                {lang === "en" ? "Cancel" : "إلغاء"}
              </Button>
              <Button
                variant="outline"
                onClick={testRecovery}
                disabled={isRecovering}
                className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300"
              >
                {lang === "en" ? "Run Recovery Test" : "اختبار الاستعادة"}
              </Button>
              <Button
                onClick={handleRecover}
                disabled={isRecovering || !pin || !key1 || !key2 || pin.length !== 4}
                className="bg-primary"
              >
                {isRecovering ? (
                  <span className="flex items-center">
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    {lang === "en" ? "Recovering..." : "جاري الاستعادة..."}
                  </span>
                ) : (
                  <span className="flex items-center">
                    <Search className="mr-2 h-4 w-4" />
                    {lang === "en" ? "Recover Text" : "استعادة النص"}
                  </span>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
