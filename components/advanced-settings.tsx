"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { translations } from "@/lib/translations"
import type { Language } from "@/lib/types"

interface AdvancedSettingsProps {
  lang: Language
  onChange: (settings: AdvancedSettingsState) => void
  defaultLength: number
  onLengthChange: (length: number) => void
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

export function AdvancedSettings({ lang, onChange, defaultLength, onLengthChange }: AdvancedSettingsProps) {
  const [settings, setSettings] = useState<AdvancedSettingsState>({
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    avoidSimilarChars: true,
    avoidAmbiguousChars: true,
    useSpecialAlgorithm: true,
    customSymbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  })

  const handleChange = (key: keyof AdvancedSettingsState, value: boolean | string) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    onChange(newSettings)
  }

  const t = translations[lang]

  return (
    <div className="space-y-4 bg-muted/40 p-4 rounded-lg">
      <div className="space-y-4">
        <h4 className="text-sm font-medium">{lang === "en" ? "Character Types" : "أنواع الأحرف"}</h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="includeUppercase"
              checked={settings.includeUppercase}
              onCheckedChange={(checked) => handleChange("includeUppercase", checked as boolean)}
            />
            <Label htmlFor="includeUppercase" className="cursor-pointer">
              {lang === "en" ? "Uppercase (A-Z)" : "الأحرف الكبيرة (A-Z)"}
            </Label>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="includeLowercase"
              checked={settings.includeLowercase}
              onCheckedChange={(checked) => handleChange("includeLowercase", checked as boolean)}
            />
            <Label htmlFor="includeLowercase" className="cursor-pointer">
              {lang === "en" ? "Lowercase (a-z)" : "الأحرف الصغيرة (a-z)"}
            </Label>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="includeNumbers"
              checked={settings.includeNumbers}
              onCheckedChange={(checked) => handleChange("includeNumbers", checked as boolean)}
            />
            <Label htmlFor="includeNumbers" className="cursor-pointer">
              {lang === "en" ? "Numbers (0-9)" : "الأرقام (0-9)"}
            </Label>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="includeSymbols"
              checked={settings.includeSymbols}
              onCheckedChange={(checked) => handleChange("includeSymbols", checked as boolean)}
            />
            <Label htmlFor="includeSymbols" className="cursor-pointer">
              {lang === "en" ? "Symbols (!@#$%^&*)" : "الرموز (!@#$%^&*)"}
            </Label>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h4 className="text-sm font-medium">{lang === "en" ? "Security Options" : "خيارات الأمان"}</h4>

        <div className="grid grid-cols-1 gap-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="avoidSimilarChars"
              checked={settings.avoidSimilarChars}
              onCheckedChange={(checked) => handleChange("avoidSimilarChars", checked as boolean)}
            />
            <Label htmlFor="avoidSimilarChars" className="cursor-pointer">
              {lang === "en" ? "Avoid similar characters (1, l, I, 0, O)" : "تجنب الأحرف المتشابهة (1, l, I, 0, O)"}
            </Label>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="avoidAmbiguousChars"
              checked={settings.avoidAmbiguousChars}
              onCheckedChange={(checked) => handleChange("avoidAmbiguousChars", checked as boolean)}
            />
            <Label htmlFor="avoidAmbiguousChars" className="cursor-pointer">
              {lang === "en"
                ? "Avoid ambiguous characters ({ } [ ] ( ) / \\ ' \" ` ~ , ; : . < >)"
                : "تجنب الأحرف الملتبسة ({ } [ ] ( ) / \\ ' \" ` ~ , ; : . < >)"}
            </Label>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Checkbox
              id="useSpecialAlgorithm"
              checked={settings.useSpecialAlgorithm}
              onCheckedChange={(checked) => handleChange("useSpecialAlgorithm", checked as boolean)}
            />
            <Label htmlFor="useSpecialAlgorithm" className="cursor-pointer">
              {lang === "en" ? "Use enhanced cryptographic algorithm" : "استخدام خوارزمية تشفير متقدمة"}
            </Label>
          </div>
        </div>
      </div>
    </div>
  )
}
