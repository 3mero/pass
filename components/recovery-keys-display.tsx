"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Copy, Key, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"

interface RecoveryKeysDisplayProps {
  pin: string
  key1: string
  key2: string
  lang: Language
  onCopy: (text: string) => void
}

export function RecoveryKeysDisplay({ pin, key1, key2, lang, onCopy }: RecoveryKeysDisplayProps) {
  const { toast } = useToast()
  const t = translations[lang]
  const [showPin, setShowPin] = useState(false)

  const handleCopyKey = (key: string, keyName: string) => {
    onCopy(key)
    toast({
      title: t.successTitle,
      description: lang === "en" ? `${keyName} copied to clipboard` : `تم نسخ ${keyName} إلى الحافظة`,
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-4 pb-3">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Lock className="h-4 w-4 text-primary mr-2" />
                <Label className="text-sm font-medium text-primary">
                  {lang === "en" ? "Recovery PIN (4 digits)" : "رمز الاستعادة (4 أرقام)"}
                </Label>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPin(!showPin)}
                className="h-8 px-2 text-primary hover:text-primary/80 hover:bg-primary/10"
              >
                {showPin ? (lang === "en" ? "Hide" : "إخفاء") : lang === "en" ? "Show" : "إظهار"}
              </Button>
            </div>

            <div className="flex justify-center">
              <div className="flex gap-2 items-center justify-center">
                {showPin
                  ? pin.split("").map((digit, index) => (
                      <div
                        key={index}
                        className="w-10 h-12 flex items-center justify-center bg-primary/10 rounded-md border border-primary/20 text-lg font-bold text-primary"
                      >
                        {digit}
                      </div>
                    ))
                  : Array(4)
                      .fill(0)
                      .map((_, index) => (
                        <div
                          key={index}
                          className="w-10 h-12 flex items-center justify-center bg-primary/10 rounded-md border border-primary/20 text-lg font-bold text-primary"
                        >
                          •
                        </div>
                      ))}
              </div>
            </div>

            <p className="text-xs text-center text-primary/70">
              {lang === "en"
                ? "Memorize this PIN. It cannot be recovered if lost."
                : "احفظ هذا الرمز. لا يمكن استعادته إذا فُقد."}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="space-y-2">
          <div className="flex items-center">
            <Key className="h-4 w-4 text-blue-500 mr-2" />
            <Label className="text-sm font-medium text-blue-500">
              {lang === "en" ? "Recovery Key 1" : "مفتاح الاستعادة 1"}
            </Label>
          </div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Input
              value={key1}
              readOnly
              className="font-mono text-sm bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleCopyKey(key1, lang === "en" ? "Key 1" : "المفتاح 1")}
              className="flex-shrink-0 border-blue-200 dark:border-blue-800 text-blue-500"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center">
            <Key className="h-4 w-4 text-amber-500 mr-2" />
            <Label className="text-sm font-medium text-amber-500">
              {lang === "en" ? "Recovery Key 2" : "مفتاح الاستعادة 2"}
            </Label>
          </div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Input
              value={key2}
              readOnly
              className="font-mono text-sm bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleCopyKey(key2, lang === "en" ? "Key 2" : "المفتاح 2")}
              className="flex-shrink-0 border-amber-200 dark:border-amber-800 text-amber-500"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 rounded-md">
        <p className="text-xs text-amber-700 dark:text-amber-300">
          {lang === "en"
            ? "Save these keys securely. You'll need both keys and the PIN to recover your original text."
            : "احفظ هذه المفاتيح بشكل آمن. ستحتاج إلى كلا المفتاحين والرمز لاستعادة النص الأصلي."}
        </p>
      </div>
    </motion.div>
  )
}
