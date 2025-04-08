import { type NextRequest, NextResponse } from "next/server"
import { generatePassword, generateEnhancedPassword } from "@/lib/password-utils"
import type { PasswordType } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { inputText, passwordLength, passwordType, options } = body

    // Validate input
    if (!inputText || typeof inputText !== "string") {
      return NextResponse.json({ error: "Input text is required" }, { status: 400 })
    }

    if (!passwordLength || typeof passwordLength !== "number" || passwordLength < 8 || passwordLength > 32) {
      return NextResponse.json({ error: "Password length must be between 8 and 32" }, { status: 400 })
    }

    if (!passwordType || (passwordType !== "unique" && passwordType !== "complex")) {
      return NextResponse.json({ error: 'Password type must be either "unique" or "complex"' }, { status: 400 })
    }

    let password: string

    // Use enhanced generation if options are provided
    if (options) {
      password = generateEnhancedPassword(inputText, passwordLength, passwordType as PasswordType, options)
    } else {
      password = generatePassword(inputText, passwordLength, passwordType as PasswordType)
    }

    return NextResponse.json({ password })
  } catch (error) {
    console.error("Error generating password:", error)
    return NextResponse.json({ error: "Failed to generate password" }, { status: 500 })
  }
}
