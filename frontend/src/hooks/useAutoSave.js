import { useEffect, useRef } from 'react'

export default function useAutoSave(key, state, saveFn, delay = 2000) {
  const timer = useRef(null)

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      try { saveFn(state) } catch (e) { /* swallow */ }
    }, delay)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [key, state, saveFn, delay])

  useEffect(() => {
    const handler = () => {
      try { saveFn(state) } catch (e) {}
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [state, saveFn])
}
