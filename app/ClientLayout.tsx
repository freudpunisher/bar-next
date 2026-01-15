"use client"

import type React from "react"

import { Analytics } from "@vercel/analytics/next"
import { useState, useEffect } from "react"
import { Toaster } from "sonner"

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem("theme")
    if (savedTheme === "light") {
      document.documentElement.classList.remove("dark")
    } else {
      document.documentElement.classList.add("dark")
    }
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <>
      {children}
      <Analytics />
      <Toaster richColors position="top-right" />
    </>
  )
}
