import { useEffect } from 'react'

export function useThemeFont(fontFamily) {
  useEffect(() => {
    if (!fontFamily) return undefined
    const id = `emrp-gf-${fontFamily.replace(/\s+/g, '-')}`
    if (document.getElementById(id)) return undefined
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
      fontFamily,
    )}:wght@400;500;600;700&display=swap`
    document.head.appendChild(link)
    return undefined
  }, [fontFamily])
}