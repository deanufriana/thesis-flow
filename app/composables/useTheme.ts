export function useTheme() {
  const isDark = useState<boolean>('thesisflow-theme-dark', () => false)

  function applyTheme(dark: boolean) {
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', dark)
      localStorage.setItem('thesisflow-theme', dark ? 'dark' : 'light')
    }
  }

  function initTheme() {
    if (import.meta.client) {
      const saved = localStorage.getItem('thesisflow-theme')
      const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
      isDark.value = dark
      applyTheme(dark)
    }
  }

  function toggleTheme() {
    isDark.value = !isDark.value
    applyTheme(isDark.value)
  }

  return { isDark, initTheme, toggleTheme }
}
