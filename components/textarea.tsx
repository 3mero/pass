"use client"

import type React from "react"

interface TextareaProps {
  id: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  rows?: number
  className?: string
  placeholder?: string
  t?: { inputPlaceholder?: string }
}

const Textarea: React.FC<TextareaProps> = ({
  id,
  value,
  onChange,
  rows = 2,
  className = "",
  placeholder = "",
  t = {},
}) => {
  return (
    <textarea
      id={id}
      value={value}
      onChange={onChange}
      rows={rows}
      className={`w-full resize-none transition-all focus-visible:ring-primary ${className}`}
      dir="ltr"
      placeholder={t.inputPlaceholder || placeholder}
    />
  )
}

export default Textarea
