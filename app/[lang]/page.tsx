import { Suspense } from "react"
import PasswordGenerator from "@/components/password-generator"
import { Skeleton } from "@/components/ui/skeleton"
import type { Language } from "@/lib/types"

export default function PasswordGeneratorPage({ params }: { params: { lang: Language } }) {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-background to-muted/50">
      <Suspense fallback={<PasswordGeneratorSkeleton />}>
        <PasswordGenerator initialLang={params.lang} />
      </Suspense>
    </main>
  )
}

function PasswordGeneratorSkeleton() {
  return (
    <div className="w-full max-w-md">
      <div className="space-y-4">
        <div className="flex flex-col items-center space-y-2">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  )
}
