"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ArrowLeft, Search, RefreshCw, AlertTriangle, Key, Copy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import { AdvancedSettings, type AdvancedSettingsState } from "@/components/advanced-settings"
import { generateReversiblePassword, reversePassword } from "@/lib/reversible-password"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"

interface ReversiblePasswordModeProps {
  lang: Language
  onClose: () => void
}

export function ReversiblePasswordMode({ lang, onClose }: ReversiblePasswordModeProps) {
  const { toast } = useToast()
  const t = translations[lang]

  const [inputText, setInputText] = useState("")
  const [passwordLength, setPasswordLength] = useState(16)
  const [useAdvancedSettings, setUseAdvancedSettings] = useState(false)
  const [advancedSettings, setAdvancedSettings] = useState<AdvancedSettingsState>({
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    avoidSimilarChars: true,
    avoidAmbiguousChars: true,
    useSpecialAlgorithm: true,
    customSymbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  })
  const [password, setPassword] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [mode, setMode] = useState<"generate" | "recover">("generate")
  const [recoveryInput, setRecoveryInput] = useState("")
  const [recoveredText, setRecoveredText] = useState<string | null>(null)
  const [isRecovering, setIsRecovering] = useState(false)
  const [showAdvancedInfo, setShowAdvancedInfo] = useState(false)
  const [testInput, setTestInput] = useState("")

  const handleGeneratePassword = () => {
    if (!inputText) {
      toast({
        title: t.errorTitle,
        description: lang === "en" ? "Please enter text to generate a password" : "الرجاء إدخال نص لتوليد كلمة مرور",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)

    try {
      // Generate a reversible password
      const newPassword = generateReversiblePassword(inputText, passwordLength, advancedSettings)
      setPassword(newPassword)

      toast({
        title: lang === "en" ? "Password Generated" : "تم توليد كلمة المرور",
        description:
          lang === "en"
            ? "Your reversible password has been generated successfully."
            : "تم توليد كلمة المرور القابلة للعكس بنجاح.",
      })
    } catch (error) {
      console.error("Error generating password:", error)
      toast({
        title: t.errorTitle,
        description: t.generalError,
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRecoverText = () => {
    if (!recoveryInput) {
      toast({
        title: t.errorTitle,
        description: lang === "en" ? "Please enter a password to recover" : "الرجاء إدخال كلمة مرور لاستعادتها",
        variant: "destructive",
      })
      return
    }

    setIsRecovering(true)
    setRecoveredText(null)

    try {
      // استخدام الخوارزمية المحسنة لاستعادة النص الأصلي
      const originalText = reversePassword(recoveryInput, 10, advancedSettings)

      if (originalText) {
        setRecoveredText(originalText)

        toast({
          title: lang === "en" ? "Text Recovered" : "تم استعادة النص",
          description:
            lang === "en" ? "The original text has been recovered successfully." : "تم استعادة النص الأصلي بنجاح.",
        })
      } else {
        // إضافة ميزة الاختبار المباشر إذا فشلت الاستعادة التلقائية
        setShowAdvancedInfo(true)

        toast({
          title: lang === "en" ? "Recovery Failed" : "فشلت عملية الاستعادة",
          description:
            lang === "en"
              ? "Could not recover the original text. Try direct testing below."
              : "تعذر استعادة النص الأصلي. جرب الاختبار المباشر أدناه.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error recovering text:", error)
      toast({
        title: t.errorTitle,
        description: t.generalError,
        variant: "destructive",
      })
    } finally {
      setIsRecovering(false)
    }
  }

  const handleTestInput = () => {
    if (!testInput || !recoveryInput) return

    // توليد كلمة مرور باستخدام النص المدخل
    const generatedPassword = generateReversiblePassword(testInput, recoveryInput.length, advancedSettings)

    // التحقق من التطابق
    if (generatedPassword === recoveryInput) {
      setRecoveredText(testInput)

      toast({
        title: lang === "en" ? "Match Found!" : "تم العثور على تطابق!",
        description:
          lang === "en" ? "The text you entered generates this password." : "النص الذي أدخلته يولد كلمة المرور هذه.",
      })
    } else {
      toast({
        title: lang === "en" ? "No Match" : "لا يوجد تطابق",
        description:
          lang === "en"
            ? "The text you entered does not generate this password."
            : "النص الذي أدخلته لا يولد كلمة المرور هذه.",
        variant: "destructive",
      })
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: lang === "en" ? "Copied" : "تم النسخ",
      description: lang === "en" ? "Copied to clipboard" : "تم النسخ إلى الحافظة",
    })
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="w-full max-w-md shadow-xl border-0 bg-gradient-to-b from-background to-background/80 backdrop-blur-sm">
        <CardHeader className="relative pb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="absolute top-4 left-4 rounded-full"
            aria-label={lang === "en" ? "Go back" : "العودة"}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="pt-10 text-center">
            <CardTitle className="text-2xl font-bold">
              {lang === "en" ? "Reversible Password Mode" : "وضع كلمة المرور القابلة للعكس"}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              {lang === "en"
                ? "Generate passwords that can be easily reversed to recover the original text"
                : "توليد كلمات مرور يمكن عكسها بسهولة لاستعادة النص الأصلي"}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-4">
          <div className="flex justify-center space-x-2 rtl:space-x-reverse">
            <Button
              variant={mode === "generate" ? "default" : "outline"}
              onClick={() => setMode("generate")}
              className="w-1/2"
            >
              {lang === "en" ? "Generate" : "توليد"}
            </Button>
            <Button
              variant={mode === "recover" ? "default" : "outline"}
              onClick={() => setMode("recover")}
              className="w-1/2"
            >
              {lang === "en" ? "Recover" : "استعادة"}
            </Button>
          </div>

          <Alert variant="outline" className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
            <AlertTitle className="text-amber-800 dark:text-amber-400">
              {lang === "en" ? "Important Security Notice" : "إشعار أمان مهم"}
            </AlertTitle>
            <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm">
              {lang === "en"
                ? "Reversible passwords are less secure than standard passwords. Use this mode only when you need to recover the original text."
                : "كلمات المرور القابلة للعكس أقل أمانًا من كلمات المرور القياسية. استخدم هذا الوضع فقط عندما تحتاج إلى استعادة النص الأصلي."}
            </AlertDescription>
          </Alert>

          {mode === "generate" ? (
            <>
              <div className="space-y-3">
                <Label htmlFor="inputText" className="text-sm font-medium">
                  {lang === "en" ? "Enter text to generate a password" : "أدخل نصًا لتوليد كلمة مرور"}
                </Label>
                <Input
                  id="inputText"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full transition-all focus-visible:ring-primary"
                  dir={lang === "ar" ? "rtl" : "ltr"}
                  placeholder={lang === "en" ? "Enter any text you'll remember" : "أدخل أي نص ستتذكره"}
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="passwordLength" className="text-sm font-medium">
                    {lang === "en" ? "Password length" : "طول كلمة المرور"}
                  </Label>
                  <span className="text-sm">
                    {passwordLength} {lang === "en" ? "characters" : "حرف"}
                  </span>
                </div>
                <input
                  id="passwordLength"
                  type="range"
                  min={8}
                  max={32}
                  value={passwordLength}
                  onChange={(e) => setPasswordLength(Number.parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Switch id="advanced-mode" checked={useAdvancedSettings} onCheckedChange={setUseAdvancedSettings} />
                <Label htmlFor="advanced-mode" className="text-sm cursor-pointer">
                  {t.advancedSettings || "Advanced Settings"}
                </Label>
              </div>

              {useAdvancedSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <AdvancedSettings
                    lang={lang}
                    onChange={setAdvancedSettings}
                    defaultLength={passwordLength}
                    onLengthChange={setPasswordLength}
                  />
                </motion.div>
              )}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg transition-all duration-300"
                  onClick={handleGeneratePassword}
                  disabled={isGenerating}
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      {lang === "en" ? "Generating..." : "جاري التوليد..."}
                    </>
                  ) : (
                    <>
                      <Key className="mr-2 h-5 w-5" />
                      {lang === "en" ? "Generate Reversible Password" : "توليد كلمة مرور قابلة للعكس"}
                    </>
                  )}
                </Button>
              </motion.div>

              {password && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium text-green-800 dark:text-green-300">
                        {lang === "en" ? "Your Reversible Password" : "كلمة المرور القابلة للعكس"}
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(password)}
                        className="h-8 px-2 text-green-700 dark:text-green-300 hover:text-green-800 hover:bg-green-100 dark:hover:bg-green-900/30"
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        {lang === "en" ? "Copy" : "نسخ"}
                      </Button>
                    </div>
                    <p className="text-green-700 dark:text-green-200 break-all font-mono bg-green-100/50 dark:bg-green-900/20 p-2 rounded">
                      {password}
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-300">
                      {lang === "en"
                        ? "This password can be reversed to recover your original text."
                        : "يمكن عكس كلمة المرور هذه لاستعادة النص الأصلي."}
                    </p>
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            <>
              <div className="space-y-3">
                <Label htmlFor="recoveryInput" className="text-sm font-medium">
                  {lang === "en" ? "Enter password to recover" : "أدخل كلمة المرور لاستعادتها"}
                </Label>
                <Input
                  id="recoveryInput"
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                  className="w-full transition-all focus-visible:ring-primary font-mono"
                  dir="ltr"
                  placeholder={lang === "en" ? "Enter the reversible password" : "أدخل كلمة المرور القابلة للعكس"}
                />
              </div>

              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Switch
                  id="advanced-mode-recover"
                  checked={useAdvancedSettings}
                  onCheckedChange={setUseAdvancedSettings}
                />
                <Label htmlFor="advanced-mode-recover" className="text-sm cursor-pointer">
                  {t.advancedSettings || "Advanced Settings"}
                </Label>
              </div>

              {useAdvancedSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <AdvancedSettings
                    lang={lang}
                    onChange={setAdvancedSettings}
                    defaultLength={passwordLength}
                    onLengthChange={setPasswordLength}
                  />
                </motion.div>
              )}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg transition-all duration-300"
                  onClick={handleRecoverText}
                  disabled={isRecovering}
                  size="lg"
                >
                  {isRecovering ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      {lang === "en" ? "Recovering..." : "جاري الاستعادة..."}
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-5 w-5" />
                      {lang === "en" ? "Recover Original Text" : "استعادة النص الأصلي"}
                    </>
                  )}
                </Button>
              </motion.div>

              {showAdvancedInfo && !recoveredText && !isRecovering && (
                <Alert
                  variant="outline"
                  className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
                >
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                  <AlertTitle className="text-amber-800 dark:text-amber-400">
                    {lang === "en" ? "Try direct testing" : "جرب الاختبار المباشر"}
                  </AlertTitle>
                  <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm space-y-2">
                    <p>
                      {lang === "en"
                        ? "If you remember any part of your original text, try entering it directly below to test if it generates your password."
                        : "إذا كنت تتذكر أي جزء من النص الأصلي الخاص بك، جرب إدخاله مباشرة أدناه لاختبار ما إذا كان يولد كلمة المرور الخاصة بك."}
                    </p>
                    <div className="mt-2 space-y-2">
                      <Input
                        placeholder={lang === "en" ? "Enter text to test" : "أدخل نصًا للاختبار"}
                        value={testInput}
                        onChange={(e) => setTestInput(e.target.value)}
                        className="w-full"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={handleTestInput}
                        disabled={!testInput || testInput.length < 1}
                      >
                        {lang === "en" ? "Test this text" : "اختبر هذا النص"}
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {recoveredText && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium text-green-800 dark:text-green-300">
                        {lang === "en" ? "Recovered Original Text" : "النص الأصلي المستعاد"}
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
                    <p className="text-sm text-green-600 dark:text-green-300">
                      {lang === "en"
                        ? "This is the original text that was used to generate the password."
                        : "هذا هو النص الأصلي الذي تم استخدامه لتوليد كلمة المرور."}
                    </p>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </CardContent>

        <CardFooter className="flex justify-between pt-2">
          <Button variant="outline" onClick={onClose}>
            {lang === "en" ? "Back" : "رجوع"}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
