"use client"

import { useCallback, useSyncExternalStore } from "react"

type Theme = "dark" | "light"
const STORAGE_KEY = "studio-finder.theme"

function readTheme(): Theme {
  if (typeof window === "undefined") return "dark"
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === "light" ? "light" : "dark"
  } catch {
    return "dark"
  }
}

function applyTheme(t: Theme) {
  if (typeof document === "undefined") return
  if (t === "light") {
    document.documentElement.setAttribute("data-theme", "light")
  } else {
    document.documentElement.removeAttribute("data-theme")
  }
  try {
    localStorage.setItem(STORAGE_KEY, t)
  } catch {}
}

type Listener = () => void
const listeners = new Set<Listener>()
let currentTheme: Theme = "dark"

function subscribe(cb: Listener) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function notifyListeners() {
  listeners.forEach((cb) => cb())
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    () => currentTheme,
    () => "dark" as Theme,
  )

  const setTheme = useCallback((t: Theme) => {
    currentTheme = t
    applyTheme(t)
    notifyListeners()
  }, [])

  return { theme, setTheme }
}

export function initTheme() {
  currentTheme = readTheme()
}
