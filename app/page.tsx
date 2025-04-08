import { redirect } from "next/navigation"

export default function HomePage() {
  // Siempre redirigir a la versión en inglés
  redirect("/en")
}
