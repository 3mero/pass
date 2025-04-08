"use client"

import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import { translations } from "@/lib/translations"
import type { Language } from "@/lib/types"

interface PasswordStrengthMeterProps {
  password: string
  lang: Language
}

export function PasswordStrengthMeter({ password, lang }: PasswordStrengthMeterProps) {
  const [strength, setStrength] = useState(0)
  const [feedback, setFeedback] = useState("")
  const t = translations[lang]

  useEffect(() => {
    if (!password) {
      setStrength(0)
      setFeedback("")
      return
    }

    // Calculate password strength
    let score = 0

    // Length check
    if (password.length >= 8) score += 1
    if (password.length >= 12) score += 1
    if (password.length >= 16) score += 1

    // Character variety check
    if (/[A-Z]/.test(password)) score += 1
    if (/[a-z]/.test(password)) score += 1
    if (/[0-9]/.test(password)) score += 1
    if (/[^A-Za-z0-9]/.test(password)) score += 1

    // Normalize score to 0-100
    const normalizedScore = Math.min(Math.floor((score / 7) * 100), 100)
    setStrength(normalizedScore)

    // Set feedback based on score
    if (normalizedScore < 30) {
      setFeedback("Weak")
    } else if (normalizedScore < 60) {
      setFeedback("Moderate")
    } else if (normalizedScore < 80) {
      setFeedback("Strong")
    } else {
      setFeedback("Very Strong")
    }
  }, [password])

  // Determine color based on strength
  const getColorClass = () => {
    if (strength < 30) return "bg-red-500"
    if (strength < 60) return "bg-yellow-500"
    if (strength < 80) return "bg-blue-500"
    return "bg-green-500"
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm">{lang === "en" ? "Password Strength" : "قوة كلمة المرور"}</span>
        <span className="text-sm font-medium">
          {lang === "en"
            ? feedback
            : feedback === "Weak"
              ? "ضعيفة"
              : feedback === "Moderate"
                ? "متوسطة"
                : feedback === "Strong"
                  ? "قوية"
                  : "قوية جداً"}
        </span>
      </div>
      <Progress value={strength} className={`h-2 ${getColorClass()}`} />
    </div>
  )
}
