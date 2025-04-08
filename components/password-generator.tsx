"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Separator } from "@/components/ui/separator"
import {
  MoonIcon,
  SunIcon,
  Eye,
  EyeOff,
  Copy,
  Info,
  RefreshCw,
  Save,
  Download,
  Shield,
  Key,
  HelpCircle,
  Trash2,
  RotateCcw,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import { generateEnhancedPassword } from "@/lib/password-utils"
import { generateRecoveryKeys } from "@/lib/recovery-key-utils"
import { AboutModal } from "@/components/about-modal"
import { RecoveryBox } from "@/components/recovery-box"
import { RecoveryKeysDisplay } from "@/components/recovery-keys-display"
import { TextRecoveryModal } from "@/components/text-recovery-modal"
import { AdvancedSettings, type AdvancedSettingsState } from "@/components/advanced-settings"
import { EnhancedPasswordStrength } from "@/components/enhanced-password-strength"
import { PasswordHistory } from "@/components/password-history"
import { savePasswordToHistory } from "@/lib/local-storage"
import { DeleteStorageModal } from "@/components/delete-storage-modal"
import { useTheme } from "next-themes"
import { useMobile } from "@/hooks/use-mobile"
import { motion } from "framer-motion"
import type { Language } from "@/lib/types"

interface PasswordGeneratorProps {
  initialLang: Language
}

export default function PasswordGenerator({ initialLang }: PasswordGeneratorProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { theme, setTheme } = useTheme()
  const isMobile = useMobile()

  // Siempre usar inglés
  const [lang, setLang] = useState<Language>("en")
  const [inputText, setInputText] = useState("")
  const [passwordLength, setPasswordLength] = useState(20)
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showAboutModal, setShowAboutModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showRecoveryBox, setShowRecoveryBox] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [useAdvancedSettings, setUseAdvancedSettings] = useState(false)
  const [createRecoveryKeys, setCreateRecoveryKeys] = useState(false)
  const [recoveryKeys, setRecoveryKeys] = useState<{ pin: string; key1: string; key2: string } | null>(null)
  const [showRecoveryModal, setShowRecoveryModal] = useState(false)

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

  const t = translations[lang]

  // Registrar el idioma actual para depuración
  useEffect(() => {
    console.log("Current interface language:", lang)
  }, [lang])

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  // Modificar la función handleGeneratePassword para normalizar el texto de entrada
  const handleGeneratePassword = async () => {
    if (inputText.trim() === "") {
      toast({
        title: t.errorTitle,
        description: t.emptyInputError,
        variant: "destructive",
      })
      return
    }

    if (isNaN(passwordLength) || passwordLength < 8 || passwordLength > 64) {
      toast({
        title: t.errorTitle,
        description: t.invalidLengthError,
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)

    try {
      // Simulate a slight delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 400))

      // Normalize input text for consistent handling of Arabic characters
      const normalizedInputText = inputText.normalize("NFC")

      // Generate the password - always use English as base language for processing
      const newPassword = generateEnhancedPassword(normalizedInputText, passwordLength, advancedSettings)
      setPassword(newPassword)
      setShowRecoveryBox(true)

      // Generate recovery keys if requested
      if (createRecoveryKeys) {
        // Incluir la configuración avanzada si se está utilizando
        const settingsToStore = useAdvancedSettings ? advancedSettings : undefined
        const keys = generateRecoveryKeys(normalizedInputText, passwordLength, settingsToStore)
        setRecoveryKeys(keys)

        // Log keys for debugging
        console.log("Generated recovery keys:", {
          pin: keys.pin,
          key1: keys.key1,
          key2: keys.key2,
          inputText: normalizedInputText,
          passwordLength,
          advancedSettings: settingsToStore,
        })
      } else {
        setRecoveryKeys(null)
      }

      // Save to history with advanced settings
      await savePasswordToHistory(normalizedInputText, passwordLength, newPassword, advancedSettings)

      toast({
        title: t.successTitle,
        description: t.passwordGeneratedMessage || "Your secure password has been generated",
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

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: t.successTitle,
      description: message,
    })
  }

  const handleSaveToPasswordManager = async () => {
    if (!password) return

    if ("credentials" in navigator) {
      try {
        const credential = await navigator.credentials.create({
          password: {
            id: window.location.origin,
            name: inputText || "Password Generator",
            password: password,
          },
        })

        toast({
          title: t.successTitle,
          description: t.savedToPasswordManager || "Saved to password manager",
        })
      } catch (error) {
        console.error("Error saving to password manager:", error)
        toast({
          title: t.errorTitle,
          description: t.passwordManagerError || "Failed to save to password manager",
          variant: "destructive",
        })
      }
    } else {
      toast({
        title: t.errorTitle,
        description: t.passwordManagerNotSupported || "Password manager not supported in this browser",
        variant: "destructive",
      })
    }
  }

  const downloadAsTextFile = () => {
    if (!password) return

    const element = document.createElement("a")
    const file = new Blob(
      [
        `${t.passwordLabel || "Password"}: ${password}\n`,
        `${t.generatedFrom || "Generated from"}: ${inputText}\n`,
        `${t.lengthLabel}: ${passwordLength}\n`,
        `${t.generatedOn || "Generated on"}: ${new Date().toLocaleString()}\n`,
      ],
      { type: "text/plain" },
    )

    element.href = URL.createObjectURL(file)
    element.download = "password-info.txt"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)

    toast({
      title: t.successTitle,
      description: t.downloadedMessage || "Password information downloaded",
    })
  }

  // Helper function to format advanced settings for display
  const formatAdvancedSettings = (settings: AdvancedSettingsState, lang: Language): string => {
    const parts = []
    if (settings.includeUppercase) parts.push(lang === "en" ? "Uppercase" : "أحرف كبيرة")
    if (settings.includeLowercase) parts.push(lang === "en" ? "Lowercase" : "أحرف صغيرة")
    if (settings.includeNumbers) parts.push(lang === "en" ? "Numbers" : "أرقام")
    if (settings.includeSymbols) parts.push(lang === "en" ? "Symbols" : "رموز")
    if (settings.avoidSimilarChars) parts.push(lang === "en" ? "No similar chars" : "لا أحرف متشابهة")
    if (settings.avoidAmbiguousChars) parts.push(lang === "en" ? "No ambiguous chars" : "لا أحرف ملتبسة")
    if (settings.useSpecialAlgorithm) parts.push(lang === "en" ? "Special algorithm" : "خوارزمية خاصة")

    return parts.join(", ")
  }

  const handleRecoveredText = (text: string) => {
    console.log("Recovered text in parent component:", text)
    setInputText(text)
    // Opcionalmente, puedes también generar la contraseña automáticamente
    // handleGeneratePassword()
  }

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md mx-auto"
      >
        <Card className="shadow-xl border-0 bg-gradient-to-b from-background to-background/80 backdrop-blur-sm">
          <CardHeader className="relative pb-2">
            <div className="absolute top-4 left-4 z-10">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleTheme}
                    aria-label={t.toggleTheme}
                    className="rounded-full"
                  >
                    {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t.toggleTheme}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="absolute top-4 right-4 z-10"></div>
            <div className="pt-10 text-center">
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ duration: 0.5 }}>
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    <Shield className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold">{t.mainTitle}</CardTitle>
                <CardDescription className="mt-2">
                  {t.subtitle || "Generate secure and memorable passwords"}
                </CardDescription>
              </motion.div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="inputText" className="text-sm font-medium flex items-center">
                  {t.instructionText}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6 ml-1">
                        <HelpCircle className="h-3 w-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">
                        {t.inputTooltip ||
                          "Enter any text you'll remember, like a website name or phrase. This will be used to generate your password."}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRecoveryModal(true)}
                  className="h-8 px-2 text-primary hover:bg-primary/10"
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1" />
                  {lang === "en" ? "Recover" : "استعادة"}
                </Button>
              </div>
              <Textarea
                id="inputText"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={2}
                className="w-full resize-none transition-all focus-visible:ring-primary"
                dir={lang === "ar" ? "rtl" : "ltr"}
                placeholder={t.inputPlaceholder || "Enter a URL, name, phrase, or any text you'll remember"}
              />

              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Checkbox
                  id="create-recovery-keys"
                  checked={createRecoveryKeys}
                  onCheckedChange={(checked) => setCreateRecoveryKeys(checked as boolean)}
                />
                <Label htmlFor="create-recovery-keys" className="text-sm cursor-pointer">
                  {lang === "en" ? "Create recovery keys" : "إنشاء مفاتيح استعادة"}
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <HelpCircle className="h-3 w-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">
                      {lang === "en"
                        ? "This will generate a PIN and two keys that can be used to recover your original text later."
                        : "سيتم إنشاء رمز PIN ومفتاحين يمكن استخدامهما لاستعادة النص الأصلي لاحقًا."}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label htmlFor="passwordLength" className="text-sm font-medium">
                  {t.lengthLabel}
                </Label>
                <Badge variant="outline" className="bg-primary/10 hover:bg-primary/20 transition-colors">
                  {passwordLength} {t.characters || "characters"}
                </Badge>
              </div>
              <Slider
                id="passwordLength"
                min={12}
                max={64}
                step={1}
                value={[passwordLength]}
                onValueChange={(values) => setPasswordLength(values[0])}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>12</span>
                <span>64</span>
              </div>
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
                    {t.generatingButton || "Generating..."}
                  </>
                ) : (
                  <>
                    <Key className="mr-2 h-5 w-5" />
                    {t.generateButton}
                  </>
                )}
              </Button>
            </motion.div>

            {password && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">{t.yourPassword || "Your Password"}</Label>
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 hover:bg-green-500/20">
                      {t.secure || "Secure"}
                    </Badge>
                  </div>
                  <div className="flex items-center border-2 border-primary/20 focus-within:border-primary rounded-md overflow-hidden transition-all bg-background/50 backdrop-blur-sm shadow-sm">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      readOnly
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 font-mono text-base"
                      dir="ltr"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowPassword(!showPassword)}
                      className="h-full border-l border-primary/20"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>

                  <EnhancedPasswordStrength password={password} lang={lang} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        onClick={() => copyToClipboard(password, t.copiedMessage)}
                        className="w-full transition-all hover:bg-primary/10"
                      >
                        <Copy className="mr-2 h-4 w-4" /> {t.copyButton}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t.copyTooltip || "Copy password to clipboard"}</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        onClick={handleSaveToPasswordManager}
                        className="w-full transition-all hover:bg-primary/10"
                      >
                        <Save className="mr-2 h-4 w-4" />
                        {t.saveButton || "Save"}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t.saveTooltip || "Save to browser's password manager"}</p>
                    </TooltipContent>
                  </Tooltip>

                  {!isMobile && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          onClick={downloadAsTextFile}
                          className="w-full transition-all hover:bg-primary/10"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          {t.downloadButton || "Download"}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{t.downloadTooltip || "Download password information as text file"}</p>
                      </TooltipContent>
                    </Tooltip>
                  )}

                  <PasswordHistory
                    lang={lang}
                    onSelectPassword={(inputText, passwordLength, advancedSettings) => {
                      setInputText(inputText)
                      setPasswordLength(passwordLength)
                      if (advancedSettings) {
                        setUseAdvancedSettings(true)
                        setAdvancedSettings(advancedSettings)
                      }
                    }}
                  />
                </div>
              </motion.div>
            )}

            {recoveryKeys && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <RecoveryKeysDisplay
                  pin={recoveryKeys.pin}
                  key1={recoveryKeys.key1}
                  key2={recoveryKeys.key2}
                  lang={lang}
                  onCopy={(text) => copyToClipboard(text, t.copiedMessage)}
                />
              </motion.div>
            )}

            {showRecoveryBox && !recoveryKeys && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <RecoveryBox
                  inputText={inputText}
                  passwordLength={passwordLength}
                  lang={lang}
                  advancedSettings={useAdvancedSettings ? advancedSettings : undefined}
                  onCopy={() => {
                    const advancedSettingsText = useAdvancedSettings
                      ? `, ${t.recoveryContentSettings || "Settings"}: ${formatAdvancedSettings(advancedSettings, lang)}`
                      : ""

                    copyToClipboard(
                      `${t.recoveryContentInput}: ${inputText}, ${t.recoveryContentLength}: ${passwordLength}${advancedSettingsText}`,
                      t.copiedMessage,
                    )
                  }}
                />
              </motion.div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-4 pt-4">
            <Separator className="my-2" />

            <div className="w-full text-center text-xs text-muted-foreground">
              <p>{t.footerText || "Your passwords are generated locally and never sent to any server."}</p>
            </div>

            <div className="grid grid-cols-2 w-full gap-4">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  variant="outline"
                  onClick={() => setShowAboutModal(true)}
                  className="w-full transition-all hover:bg-primary/10 border-primary/20"
                >
                  <Info className="mr-2 h-4 w-4" /> {t.aboutButton}
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button variant="destructive" onClick={() => setShowDeleteModal(true)} className="w-full">
                  <Trash2 className="mr-2 h-4 w-4" /> {lang === "en" ? "Clear Storage" : "حذف التخزين"}
                </Button>
              </motion.div>
            </div>
          </CardFooter>

          <AboutModal isOpen={showAboutModal} onClose={() => setShowAboutModal(false)} lang={lang} />
          <DeleteStorageModal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} lang={lang} />
          <TextRecoveryModal
            isOpen={showRecoveryModal}
            onClose={() => setShowRecoveryModal(false)}
            lang={lang}
            onRecovered={handleRecoveredText}
          />
        </Card>
      </motion.div>
    </TooltipProvider>
  )
}
