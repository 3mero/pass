"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface AboutModalProps {
  isOpen: boolean
  onClose: () => void
  lang: "en" | "ar"
}

const translations = {
  en: {
    aboutTitle: "About Advanced Password Generator",
  },
  ar: {
    aboutTitle: "حول مولد كلمات المرور المتقدم",
  },
}

export function AboutModal({ isOpen, onClose, lang }: AboutModalProps) {
  const t = translations[lang]

  const openWhatsApp = () => {
    window.open(`https://wa.me/96892670679`, "_blank")
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl">{t.aboutTitle}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 my-4">
          <div className="space-y-6">
            <p className="text-foreground">
              {lang === "en"
                ? "Advanced Password Generator is a state-of-the-art security tool designed to create cryptographically secure passwords while maintaining recoverability of your original input."
                : "مولد كلمات المرور المتقدم هو أداة أمان متطورة مصممة لإنشاء كلمات مرور آمنة تشفيريًا مع الحفاظ على إمكانية استعادة النص الأصلي."}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                <h3 className="font-semibold text-primary">{lang === "en" ? "Key Features:" : "الميزات الرئيسية:"}</h3>
                <ul className="list-disc list-inside space-y-2 text-sm">
                  <li>
                    {lang === "en"
                      ? "Deterministic password generation based on your input text"
                      : "توليد كلمات مرور حتمية بناءً على النص المدخل"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Advanced cryptographic algorithms with multiple security layers"
                      : "خوارزميات تشفير متقدمة مع طبقات أمان متعددة"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Customizable password complexity with advanced settings"
                      : "إمكانية تخصيص تعقيد كلمة المرور من خلال الإعدادات المتقدمة"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Secure recovery system with PIN and dual-key protection"
                      : "نظام استعادة آمن مع حماية بواسطة رمز PIN ومفتاحين"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Password strength analysis and security recommendations"
                      : "تحليل قوة كلمة المرور وتوصيات الأمان"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Local password history with encrypted storage"
                      : "سجل محلي لكلمات المرور مع تخزين مشفر"}
                  </li>
                </ul>
              </div>

              <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                <h3 className="font-semibold text-primary">
                  {lang === "en" ? "Technical Implementation:" : "التنفيذ التقني:"}
                </h3>
                <ul className="list-disc list-inside space-y-2 text-sm">
                  <li>
                    {lang === "en"
                      ? "Built with Next.js and TypeScript for maximum performance and type safety"
                      : "مبني باستخدام Next.js وTypeScript لتحقيق أقصى أداء وأمان للأنواع"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Multi-layer encryption using SHA-256, SHA-512, and AES-GCM algorithms"
                      : "تشفير متعدد الطبقات باستخدام خوارزميات SHA-256 وSHA-512 وAES-GCM"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Client-side processing with Web Crypto API for maximum security"
                      : "معالجة على جانب العميل باستخدام واجهة برمجة التطبيقات Web Crypto للحصول على أقصى قدر من الأمان"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Five security layers: input normalization, salting, hashing, character mapping, and entropy enhancement"
                      : "خمس طبقات أمان: تطبيع المدخلات، إضافة الملح، التجزئة، تعيين الأحرف، وتعزيز العشوائية"}
                  </li>
                  <li>
                    {lang === "en"
                      ? "Responsive UI with Tailwind CSS and shadcn/ui components"
                      : "واجهة مستخدم متجاوبة مع Tailwind CSS ومكونات shadcn/ui"}
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-3 bg-primary/5 p-4 rounded-lg border border-primary/10">
              <h3 className="font-semibold text-primary">{lang === "en" ? "How It Works:" : "كيف يعمل:"}</h3>
              <p className="text-sm">
                {lang === "en"
                  ? "The generator creates a unique, deterministic password by processing your input text through multiple cryptographic functions. This ensures that the same input always produces the same password, while maintaining high security standards. All processing happens locally in your browser - your data never leaves your device."
                  : "ينشئ المولد كلمة مرور فريدة وحتمية من خلال معالجة النص المدخل عبر وظائف تشفير متعددة. هذا يضمن أن نفس المدخلات تنتج دائمًا نفس كلمة المرور، مع الحفاظ على معايير أمان عالية. تتم جميع المعالجات محليًا في متصفحك - لا تغادر بياناتك جهازك أبدًا."}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-2 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center">
                <span className="font-medium">Omar K.H.</span>
                <span className="text-muted-foreground ml-2">+96892670679</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {lang === "en"
                  ? "© 2025 Advanced Password Generator. All processing is done locally."
                  : "© 2025 مولد كلمات المرور المتقدم. تتم جميع المعالجات محليًا."}
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              className="bg-green-500 hover:bg-green-600 text-white h-10 w-10"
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

        <DialogFooter className="mt-4">
          <Button onClick={onClose} className="w-full sm:w-auto">
            {lang === "en" ? "Close" : "إغلاق"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
