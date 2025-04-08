"use client"

import { Button } from "@/components/ui/button"
import { Copy, AlertTriangle } from "lucide-react"
import { translations } from "@/lib/translations"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"

interface AdvancedSettingsState {
  includeUppercase: boolean
  includeLowercase: boolean
  includeNumbers: boolean
  includeSymbols: boolean
  avoidSimilarChars: boolean
  avoidAmbiguousChars: boolean
  useSpecialAlgorithm: boolean
}

interface RecoveryBoxProps {
  inputText: string
  passwordLength: number
  lang: Language
  onCopy: () => void
  advancedSettings?: AdvancedSettingsState
}

export function RecoveryBox({ inputText, passwordLength, lang, onCopy, advancedSettings }: RecoveryBoxProps) {
  const t = translations[lang]

  // Format advanced settings for display
  const formatAdvancedSettings = () => {
    if (!advancedSettings) return ""

    const settings = []
    if (advancedSettings.includeUppercase) settings.push(lang === "en" ? "Uppercase" : "أحرف كبيرة")
    if (advancedSettings.includeLowercase) settings.push(lang === "en" ? "Lowercase" : "أحرف صغيرة")
    if (advancedSettings.includeNumbers) settings.push(lang === "en" ? "Numbers" : "أرقام")
    if (advancedSettings.includeSymbols) settings.push(lang === "en" ? "Symbols" : "رموز")
    if (advancedSettings.avoidSimilarChars) settings.push(lang === "en" ? "No similar chars" : "لا أحرف متشابهة")
    if (advancedSettings.avoidAmbiguousChars) settings.push(lang === "en" ? "No ambiguous chars" : "لا أحرف ملتبسة")
    if (advancedSettings.useSpecialAlgorithm) settings.push(lang === "en" ? "Special algorithm" : "خوارزمية خاصة")

    return settings.join(", ")
  }

  const advancedSettingsText = formatAdvancedSettings()

  return (
    <motion.div
      className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 rounded-md space-y-3"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-medium text-amber-800 dark:text-amber-400">{t.recoveryBox}</h3>
          <p className="text-sm text-amber-700 dark:text-amber-300 mt-1 break-words">
            {t.recoveryContentInput}: <span className="font-medium">{inputText}</span>, {t.recoveryContentLength}:{" "}
            <span className="font-medium">{passwordLength}</span>
            {advancedSettingsText && (
              <>
                , {t.recoveryContentSettings || "Settings"}: <span className="font-medium">{advancedSettingsText}</span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onCopy}
          className="w-full bg-amber-100 dark:bg-amber-900/50 border-amber-200 dark:border-amber-800 hover:bg-amber-200 dark:hover:bg-amber-900 text-amber-800 dark:text-amber-300"
        >
          <Copy className="mr-2 h-4 w-4" /> {t.copyRecoveryButton}
        </Button>
        <p className="text-xs text-amber-600 dark:text-amber-400">{t.recoveryWarning}</p>
      </div>
    </motion.div>
  )
}
