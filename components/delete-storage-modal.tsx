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
import { Trash2 } from "lucide-react"
import { clearPasswordHistory } from "@/lib/local-storage"
import { useToast } from "@/hooks/use-toast"
import { translations } from "@/lib/translations"
import type { Language } from "@/lib/types"

interface DeleteStorageModalProps {
  isOpen: boolean
  onClose: () => void
  lang: Language
}

export function DeleteStorageModal({ isOpen, onClose, lang }: DeleteStorageModalProps) {
  const { toast } = useToast()
  const t = translations[lang]
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)

    // Simulate a delay for better UX
    setTimeout(async () => {
      try {
        await clearPasswordHistory()
        toast({
          title: lang === "en" ? "Storage Cleared" : "تم حذف التخزين",
          description: lang === "en" ? "All stored passwords have been deleted" : "تم حذف جميع كلمات المرور المخزنة",
        })
      } catch (error) {
        console.error("Error clearing storage:", error)
        toast({
          title: t.errorTitle,
          description: t.generalError,
          variant: "destructive",
        })
      } finally {
        setIsDeleting(false)
        onClose()
      }
    }, 1000)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isDeleting && !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{lang === "en" ? "Clear Local Storage" : "حذف التخزين المحلي"}</DialogTitle>
          <DialogDescription>
            {lang === "en"
              ? "This will permanently delete all stored passwords from your device. This action cannot be undone."
              : "سيؤدي هذا إلى حذف جميع كلمات المرور المخزنة من جهازك بشكل دائم. لا يمكن التراجع عن هذا الإجراء."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center py-6">
          <div className="h-24 w-24 flex items-center justify-center bg-red-100 dark:bg-red-900/20 rounded-full">
            <Trash2 className="h-12 w-12 text-red-500" />
          </div>
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            {lang === "en" ? "Cancel" : "إلغاء"}
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting ? (
              <span className="flex items-center">
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                {lang === "en" ? "Deleting..." : "جاري الحذف..."}
              </span>
            ) : (
              <span className="flex items-center">
                <Trash2 className="mr-2 h-4 w-4" />
                {lang === "en" ? "Delete All" : "حذف الكل"}
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
