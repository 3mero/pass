"use client"

import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import { Check, X, AlertTriangle, Shield } from "lucide-react"
import { translations } from "@/lib/translations"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"

interface EnhancedPasswordStrengthProps {
  password: string
  lang: Language
}

export function EnhancedPasswordStrength({ password, lang }: EnhancedPasswordStrengthProps) {
  const [strength, setStrength] = useState(0)
  const [feedback, setFeedback] = useState("")
  const [criteria, setCriteria] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    numbers: false,
    symbols: false,
    noPatterns: false,
    noCommonWords: false,
    entropy: false,
  })

  const t = translations[lang]

  useEffect(() => {
    if (!password) {
      setStrength(0)
      setFeedback("")
      setCriteria({
        length: false,
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
        noPatterns: false,
        noCommonWords: false,
        entropy: false,
      })
      return
    }

    // Check criteria
    const hasLength = password.length >= 16
    const hasUppercase = /[A-Z]/.test(password)
    const hasLowercase = /[a-z]/.test(password)
    const hasNumbers = /[0-9]/.test(password)
    const hasSymbols = /[^A-Za-z0-9]/.test(password)

    // Check for common patterns (sequential characters, repeated characters)
    const hasNoPatterns = !(
      /(.)\1{2,}/.test(password) || // No more than 2 identical chars in a row
      /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(
        password,
      )
    )

    // Check for common words
    const commonWords = ["password", "admin", "123456", "qwerty", "welcome"]
    const hasNoCommonWords = !commonWords.some((word) => password.toLowerCase().includes(word))

    // Calculate entropy (bits per character)
    let charsetSize = 0
    if (hasUppercase) charsetSize += 26
    if (hasLowercase) charsetSize += 26
    if (hasNumbers) charsetSize += 10
    if (hasSymbols) charsetSize += 33 // Approximate number of common symbols

    const entropy = Math.log2(Math.pow(charsetSize, password.length))
    const hasHighEntropy = entropy > 80 // 80 bits is considered strong

    const updatedCriteria = {
      length: hasLength,
      uppercase: hasUppercase,
      lowercase: hasLowercase,
      numbers: hasNumbers,
      symbols: hasSymbols,
      noPatterns: hasNoPatterns,
      noCommonWords: hasNoCommonWords,
      entropy: hasHighEntropy,
    }

    setCriteria(updatedCriteria)

    // Calculate score (0-100)
    let score = 0
    if (hasLength) score += 15
    if (hasUppercase) score += 10
    if (hasLowercase) score += 10
    if (hasNumbers) score += 10
    if (hasSymbols) score += 15
    if (hasNoPatterns) score += 15
    if (hasNoCommonWords) score += 10
    if (hasHighEntropy) score += 15

    // Entropy bonus for longer passwords
    if (password.length > 20) score += Math.min(10, (password.length - 20) * 0.5)

    // Cap at 100
    score = Math.min(100, score)

    setStrength(score)

    // Set feedback based on score
    if (score < 40) {
      setFeedback(lang === "en" ? "Weak" : "ضعيفة")
    } else if (score < 70) {
      setFeedback(lang === "en" ? "Moderate" : "متوسطة")
    } else if (score < 90) {
      setFeedback(lang === "en" ? "Strong" : "قوية")
    } else {
      setFeedback(lang === "en" ? "Very Strong" : "قوية جداً")
    }
  }, [password, lang])

  // Determine color based on strength
  const getColorClass = () => {
    if (strength < 40) return "bg-red-500"
    if (strength < 70) return "bg-yellow-500"
    if (strength < 90) return "bg-blue-500"
    return "bg-green-500"
  }

  const criteriaLabels = {
    en: {
      length: "At least 16 characters",
      uppercase: "Contains uppercase letters",
      lowercase: "Contains lowercase letters",
      numbers: "Contains numbers",
      symbols: "Contains symbols",
      noPatterns: "No common patterns",
      noCommonWords: "No common words",
      entropy: "High entropy (randomness)",
    },
    ar: {
      length: "16 حرف على الأقل",
      uppercase: "يحتوي على أحرف كبيرة",
      lowercase: "يحتوي على أحرف صغيرة",
      numbers: "يحتوي على أرقام",
      symbols: "يحتوي على رموز",
      noPatterns: "لا أنماط شائعة",
      noCommonWords: "لا كلمات شائعة",
      entropy: "عشوائية عالية",
    },
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm flex items-center">
            <Shield className="h-3 w-3 mr-1 text-primary" />
            {lang === "en" ? "Password Strength" : "قوة كلمة المرور"}
          </span>
          <span
            className={`text-sm font-medium ${
              strength < 40
                ? "text-red-500"
                : strength < 70
                  ? "text-yellow-500"
                  : strength < 90
                    ? "text-blue-500"
                    : "text-green-500"
            }`}
          >
            {feedback}
          </span>
        </div>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${strength}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <Progress value={strength} className={`h-2 ${getColorClass()}`} />
        </motion.div>
      </div>

      {password && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          {Object.entries(criteria).map(([key, met]) => (
            <motion.div
              key={key}
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {met ? <Check className="h-4 w-4 text-green-500" /> : <X className="h-4 w-4 text-red-500" />}
              <span className={met ? "" : "text-muted-foreground"}>
                {criteriaLabels[lang][key as keyof typeof criteriaLabels.en]}
              </span>
            </motion.div>
          ))}
        </div>
      )}

      {password && strength < 70 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start gap-2 p-3 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 rounded-md text-sm"
        >
          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <p>
            {lang === "en"
              ? "Consider using a longer password with a mix of character types for better security."
              : "يُنصح باستخدام كلمة مرور أطول مع مزيج من أنواع الأحرف المختلفة لتحسين الأمان."}
          </p>
        </motion.div>
      )}
    </div>
  )
}
