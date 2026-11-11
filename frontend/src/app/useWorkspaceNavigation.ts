import { useEffect, useRef, useState } from 'react'
import { readRoute } from './navigation'

export function useWorkspaceNavigation() {
  const [route, setRoute] = useState(readRoute)
  const [mobileMenu, setMobileMenu] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute())
      setMobileMenu(false)
      requestAnimationFrame(() => {
        titleRef.current?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return { route, mobileMenu, setMobileMenu, titleRef }
}
