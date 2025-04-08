"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Clock, Copy, Trash2, Eye, EyeOff, History } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import {
  getPasswordHistory,
  getPasswordFromHistory,
  deletePasswordFromHistory,
  clearPasswordHistory,
  type PasswordHistoryItem,
} from "@/lib/local-storage"
import { motion } from "framer-motion"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { Language } from "@/lib/types"
import type { AdvancedSettingsState } from "@/lib/types"

interface PasswordHistoryProps {
  lang: Language
  onSelectPassword: (inputText: string, passwordLength: number, advancedSettings?: AdvancedSettingsState) => void
}

export function PasswordHistory({ lang, onSelectPassword }: PasswordHistoryProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [history, setHistory] = useState<PasswordHistoryItem[]>([])
  const [selectedPassword, setSelectedPassword] = useState<{ id: string; password: string } | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [passwordToDelete, setPasswordToDelete] = useState<string | null>(null)
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)

  const { toast } = useToast()
  const t = translations[lang]

  // Load history when dialog opens
  useEffect(() => {
    if (isOpen) {
      loadHistory()
    }
  }, [isOpen])

  const loadHistory = async () => {
    const passwordHistory = await getPasswordHistory()
    setHistory(passwordHistory)
  }

  const handleViewPassword = async (id: string) => {
    const password = await getPasswordFromHistory(id)
    if (password) {
      setSelectedPassword({ id, password })
    } else {
      toast({
        title: lang === "en" ? "Error" : "خطأ",
        description: lang === "en" ? "Could not decrypt password" : "تعذر فك تشفير كلمة المرور",
        variant: "destructive",
      })
    }
  }

  const handleCopyPassword = async (id: string) => {
    const password = await getPasswordFromHistory(id)
    if (password) {
      navigator.clipboard.writeText(password)
      toast({
        title: lang === "en" ? "Success" : "نجاح",
        description: lang === "en" ? "Password copied to clipboard" : "تم نسخ كلمة المرور إلى الحافظة",
      })
    } else {
      toast({
        title: lang === "en" ? "Error" : "خطأ",
        description: lang === "en" ? "Could not decrypt password" : "تعذر فك تشفير كلمة المرور",
        variant: "destructive",
      })
    }
  }

  const handleDeletePassword = async () => {
    if (passwordToDelete) {
      await deletePasswordFromHistory(passwordToDelete)
      await loadHistory()
      setPasswordToDelete(null)
      setIsDeleteDialogOpen(false)

      toast({
        title: lang === "en" ? "Success" : "نجاح",
        description: lang === "en" ? "Password deleted from history" : "تم حذف كلمة المرور من السجل",
      })
    }
  }

  const handleClearHistory = async () => {
    await clearPasswordHistory()
    setHistory([])
    setIsClearDialogOpen(false)

    toast({
      title: lang === "en" ? "Success" : "نجاح",
      description: lang === "en" ? "Password history cleared" : "تم مسح سجل كلمات المرور",
    })
  }

  const handleUsePassword = (item: PasswordHistoryItem) => {
    let advancedSettings: AdvancedSettingsState | undefined = undefined

    if (item.advancedSettings) {
      try {
        advancedSettings = JSON.parse(item.advancedSettings)
      } catch (error) {
        console.error("Error parsing advanced settings:", error)
      }
    }

    onSelectPassword(item.inputText, item.passwordLength, advancedSettings)
    setIsOpen(false)
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString(lang === "en" ? "en-US" : "ar-SA")
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            className="w-full transition-all hover:bg-primary/10"
            onClick={() => setIsOpen(true)}
          >
            <History className="mr-2 h-4 w-4" />
            {lang === "en" ? "History" : "السجل"}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{lang === "en" ? "View password history" : "عرض سجل كلمات المرور"}</p>
        </TooltipContent>
      </Tooltip>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>{lang === "en" ? "Password History" : "سجل كلمات المرور"}</DialogTitle>
            <DialogDescription>
              {lang === "en"
                ? "Your previously generated passwords are securely stored on this device."
                : "يتم تخزين كلمات المرور التي تم إنشاؤها سابقًا بشكل آمن على هذا الجهاز."}
            </DialogDescription>
          </DialogHeader>

          {history.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center py-8 text-center"
            >
              <Clock className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {lang === "en"
                  ? "No password history found. Generate passwords to see them here."
                  : "لم يتم العثور على سجل لكلمات المرور. قم بإنشاء كلمات مرور لرؤيتها هنا."}
              </p>
            </motion.div>
          ) : (
            <>
              <ScrollArea className="h-[300px] rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{lang === "en" ? "Input Text" : "النص المدخل"}</TableHead>
                      <TableHead className="w-[100px]">{lang === "en" ? "Length" : "الطول"}</TableHead>
                      <TableHead className="w-[150px]">{lang === "en" ? "Date" : "التاريخ"}</TableHead>
                      <TableHead className="text-right w-[120px]">{lang === "en" ? "Actions" : "الإجراءات"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell className="font-medium truncate max-w-[150px]">{item.inputText}</TableCell>
                        <TableCell>{item.passwordLength}</TableCell>
                        <TableCell>{formatDate(item.timestamp)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleViewPassword(item.id)}
                              title={lang === "en" ? "View Password" : "عرض كلمة المرور"}
                              className="h-8 w-8 rounded-full"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopyPassword(item.id)}
                              title={lang === "en" ? "Copy Password" : "نسخ كلمة المرور"}
                              className="h-8 w-8 rounded-full"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setPasswordToDelete(item.id)
                                setIsDeleteDialogOpen(true)
                              }}
                              title={lang === "en" ? "Delete Password" : "حذف كلمة المرور"}
                              className="h-8 w-8 rounded-full text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleUsePassword(item)}
                              title={lang === "en" ? "Use This Password" : "استخدام كلمة المرور هذه"}
                              className="h-8 w-8 rounded-full"
                            >
                              <Clock className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>

              <DialogFooter className="flex justify-between items-center">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setIsClearDialogOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  {lang === "en" ? "Clear History" : "مسح السجل"}
                </Button>
                <Button onClick={() => setIsOpen(false)}>{lang === "en" ? "Close" : "إغلاق"}</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* View Password Dialog */}
      <Dialog
        open={!!selectedPassword}
        onOpenChange={() => {
          setSelectedPassword(null)
          setShowPassword(false)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{lang === "en" ? "Stored Password" : "كلمة المرور المخزنة"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center border-2 border-primary/20 rounded-md overflow-hidden">
              <input
                type={showPassword ? "text" : "password"}
                value={selectedPassword?.password || ""}
                readOnly
                className="flex-1 px-3 py-2 border-0 focus:outline-none font-mono"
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
            <Button
              className="w-full"
              onClick={() => {
                if (selectedPassword) {
                  navigator.clipboard.writeText(selectedPassword.password)
                  toast({
                    title: lang === "en" ? "Success" : "نجاح",
                    description: lang === "en" ? "Password copied to clipboard" : "تم نسخ كلمة المرور إلى الحافظة",
                  })
                }
              }}
            >
              <Copy className="mr-2 h-4 w-4" />
              {lang === "en" ? "Copy Password" : "نسخ كلمة المرور"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{lang === "en" ? "Delete Password" : "حذف كلمة المرور"}</AlertDialogTitle>
            <AlertDialogDescription>
              {lang === "en"
                ? "Are you sure you want to delete this password? This action cannot be undone."
                : "هل أنت متأكد أنك تريد حذف كلمة المرور هذه؟ لا يمكن التراجع عن هذا الإجراء."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{lang === "en" ? "Cancel" : "إلغاء"}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePassword}>{lang === "en" ? "Delete" : "حذف"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear History Confirmation Dialog */}
      <AlertDialog open={isClearDialogOpen} onOpenChange={setIsClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{lang === "en" ? "Clear Password History" : "مسح سجل كلمات المرور"}</AlertDialogTitle>
            <AlertDialogDescription>
              {lang === "en"
                ? "Are you sure you want to clear your entire password history? This action cannot be undone."
                : "هل أنت متأكد أنك تريد مسح سجل كلمات المرور بالكامل؟ لا يمكن التراجع عن هذا الإجراء."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{lang === "en" ? "Cancel" : "إلغاء"}</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearHistory}>{lang === "en" ? "Clear" : "مسح"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  )
}
