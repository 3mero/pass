"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ArrowLeft, Search, RefreshCw, AlertTriangle, Check } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import { AdvancedSettings, type AdvancedSettingsState } from "@/components/advanced-settings"
import { decodePassword } from "@/lib/password-decoder"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"
import { generateEnhancedPassword } from "@/lib/password-utils"

interface PasswordReverseLookupProps {
  lang: Language
  onClose: () => void
  onInputFound: (inputText: string, length: number, settings?: AdvancedSettingsState) => void
}

export function PasswordReverseLookup({ lang, onClose, onInputFound }: PasswordReverseLookupProps) {
  const { toast } = useToast()
  const t = translations[lang]

  const [password, setPassword] = useState("")
  const [passwordLength, setPasswordLength] = useState(0)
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
  const [isSearching, setIsSearching] = useState(false)
  const [foundInput, setFoundInput] = useState<string | null>(null)
  const [possibleInputs, setPossibleInputs] = useState<string[]>([])
  const [searchProgress, setSearchProgress] = useState(0)
  const [showAdvancedInfo, setShowAdvancedInfo] = useState(false)
  const [testInput, setTestInput] = useState<string>("")

  // تحديث طول كلمة المرور تلقائياً عند تغييرها
  useEffect(() => {
    if (password) {
      setPasswordLength(password.length)
    }
  }, [password])

  // تحسين دالة البحث عن النص الأصلي

  const handleSearch = async () => {
    if (!password) {
      toast({
        title: t.errorTitle,
        description: lang === "en" ? "Please enter a password to search for" : "الرجاء إدخال كلمة مرور للبحث عنها",
        variant: "destructive",
      })
      return
    }

    setIsSearching(true)
    setFoundInput(null)
    setPossibleInputs([])
    setSearchProgress(0)
    setShowAdvancedInfo(true)

    try {
      // محاولة البحث عن النص الأصلي
      const results = await decodePassword(password, advancedSettings, (progress) => {
        setSearchProgress(progress)
      })

      if (results.length > 0) {
        // إذا وجدنا نتيجة، نعرضها
        setFoundInput(results[0])
        onInputFound(results[0], passwordLength, useAdvancedSettings ? advancedSettings : undefined)

        // إذا وجدنا نتائج متعددة، نعرضها جميعًا
        if (results.length > 1) {
          setPossibleInputs(results)
        }
      } else {
        // لم يتم العثور على تطابقات
        toast({
          title: lang === "en" ? "No matches found" : "لم يتم العثور على تطابقات",
          description:
            lang === "en" ? "Try using the direct testing feature below" : "جرب استخدام ميزة الاختبار المباشر أدناه",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error searching for input:", error)
      toast({
        title: t.errorTitle,
        description: t.generalError,
        variant: "destructive",
      })
    } finally {
      setIsSearching(false)
      setSearchProgress(100)
    }
  }

  // تحسين دالة الاختبار المباشر
  const handleTestInput = () => {
    if (!testInput || !password) return

    // توليد كلمة مرور باستخدام النص المدخل
    const generatedPassword = generateEnhancedPassword(testInput, passwordLength, advancedSettings)

    // التحقق من التطابق
    if (generatedPassword === password) {
      setFoundInput(testInput)
      onInputFound(testInput, passwordLength, useAdvancedSettings ? advancedSettings : undefined)

      toast({
        title: lang === "en" ? "Match found!" : "تم العثور على تطابق!",
        description:
          lang === "en" ? "The text you entered generates this password." : "النص الذي أدخلته يولد كلمة المرور هذه.",
      })
    } else {
      // إذا لم يتطابق، نعرض الكلمة المرور المولدة للمقارنة
      toast({
        title: lang === "en" ? "No match" : "لا يوجد تطابق",
        description:
          lang === "en"
            ? "The text you entered does not generate this password."
            : "النص الذي أدخلته لا يولد كلمة المرور هذه.",
        variant: "destructive",
      })

      console.log("Generated password:", generatedPassword)
      console.log("Original password:", password)
    }
  }

  const handleSelectInput = (input: string) => {
    setFoundInput(input)
    onInputFound(input, passwordLength, useAdvancedSettings ? advancedSettings : undefined)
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
              {lang === "en" ? "Recover Original Text" : "استعادة النص الأصلي"}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-4">
          <div className="space-y-3">
            <Label htmlFor="password" className="text-sm font-medium">
              {lang === "en" ? "Enter the generated password" : "أدخل كلمة المرور المولدة"}
            </Label>
            <Input
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full transition-all focus-visible:ring-primary font-mono"
              dir="ltr"
              placeholder={
                lang === "en"
                  ? "Enter the password you want to find the source for"
                  : "أدخل كلمة المرور التي تريد العثور على مصدرها"
              }
            />
            {password && (
              <p className="text-xs text-muted-foreground">
                {lang === "en" ? "Password length: " : "طول كلمة المرور: "}
                <span className="font-medium">{passwordLength}</span>
                {lang === "en" ? " characters" : " حرف"}
              </p>
            )}
          </div>

          {password && (
            <Alert variant="outline" className="bg-primary/5 border-primary/20">
              <AlertTriangle className="h-4 w-4 text-primary" />
              <AlertTitle className="text-primary">
                {lang === "en" ? "How this works" : "كيف تعمل هذه الميزة"}
              </AlertTitle>
              <AlertDescription className="text-sm">
                {lang === "en"
                  ? "This feature attempts to reverse-engineer your password to find the original text that was used to generate it. The process may take some time depending on the complexity of your password."
                  : "تحاول هذه الميزة تفكيك كلمة المرور الخاصة بك للعثور على النص الأصلي الذي تم استخدامه لإنشائها. قد تستغرق العملية بعض الوقت اعتمادًا على تعقيد كلمة المرور الخاصة بك."}
              </AlertDescription>
            </Alert>
          )}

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

          {showAdvancedInfo && (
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
                    value={testInput || ""}
                    onChange={(e) => setTestInput(e.target.value)}
                    className="w-full"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={handleTestInput}
                    disabled={!testInput || testInput.length < 3}
                  >
                    {lang === "en" ? "Test this text" : "اختبر هذا النص"}
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg transition-all duration-300"
              onClick={handleSearch}
              disabled={isSearching}
              size="lg"
            >
              {isSearching ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  {lang === "en" ? "Searching..." : "جاري البحث..."}
                </>
              ) : (
                <>
                  <Search className="mr-2 h-5 w-5" />
                  {lang === "en" ? "Find Original Text" : "البحث عن النص الأصلي"}
                </>
              )}
            </Button>
          </motion.div>

          {isSearching && (
            <div className="space-y-2">
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 rounded-full"
                  style={{ width: `${searchProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-center text-muted-foreground">
                {lang === "en" ? `Searching... ${searchProgress}% complete` : `جاري البحث... ${searchProgress}% مكتمل`}
              </p>
            </div>
          )}

          {foundInput && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md"
            >
              <div className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-green-800 dark:text-green-300 mb-2">
                    {lang === "en" ? "Original Text Found!" : "تم العثور على النص الأصلي!"}
                  </h3>
                  <p className="text-green-700 dark:text-green-200 break-all font-mono">{foundInput}</p>
                  <p className="text-sm text-green-600 dark:text-green-300 mt-2">
                    {lang === "en"
                      ? "This text was used to generate your password."
                      : "تم استخدام هذا النص لتوليد كلمة المرور الخاصة بك."}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {possibleInputs.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-3"
            >
              <h3 className="font-medium">
                {lang === "en" ? "Multiple possible matches found:" : "تم العثور على عدة تطابقات محتملة:"}
              </h3>
              <div className="max-h-40 overflow-y-auto border rounded-md p-2">
                {possibleInputs.map((input, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="w-full justify-start text-left mb-1 font-mono"
                    onClick={() => handleSelectInput(input)}
                  >
                    {input}
                  </Button>
                ))}
              </div>
            </motion.div>
          )}

          {showAdvancedInfo && !foundInput && !isSearching && (
            <Alert
              variant="outline"
              className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
            >
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
              <AlertTitle className="text-amber-800 dark:text-amber-400">
                {lang === "en" ? "Tips for finding your text" : "نصائح للعثور على النص الخاص بك"}
              </AlertTitle>
              <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm space-y-2">
                <p>
                  {lang === "en"
                    ? "If you remember any part of your original text, try entering it directly as a password and generate a new password to compare."
                    : "إذا كنت تتذكر أي جزء من النص الأصلي الخاص بك، حاول إدخاله مباشرة ككلمة مرور وتوليد كلمة مرور جديدة للمقارنة."}
                </p>
                <p>
                  {lang === "en"
                    ? "Make sure the advanced settings match what you used when generating the original password."
                    : "تأكد من أن الإعدادات المتقدمة تتطابق مع ما استخدمته عند إنشاء كلمة المرور الأصلية."}
                </p>
              </AlertDescription>
            </Alert>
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
