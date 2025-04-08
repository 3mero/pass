"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { translations } from "@/lib/translations"
import { Button } from "@/components/ui/button"
import type { Language } from "@/lib/types"

interface AboutModalProps {
  isOpen: boolean
  onClose: () => void
  lang: Language
}

export function AboutModal({ isOpen, onClose, lang }: AboutModalProps) {
  const t = translations[lang]

  const openWhatsApp = () => {
    window.open(`https://wa.me/96892670679`, "_blank")
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t.aboutTitle}</DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-foreground">{t.aboutText}</DialogDescription>

        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="font-medium">Omar K.H.</span>
              <span className="text-muted-foreground ml-2">+96892670679</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              className="bg-green-500 hover:bg-green-600 text-white"
              onClick={openWhatsApp}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="white"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-message-circle"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
