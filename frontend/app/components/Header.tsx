'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { showToast } from './Toast'

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('accessToken')
      setIsLoggedIn(!!token)
    }
    
    checkAuth()
    
    window.addEventListener('storage', checkAuth)
    window.addEventListener('authChange', checkAuth)
    
    return () => {
      window.removeEventListener('storage', checkAuth)
      window.removeEventListener('authChange', checkAuth)
    }
  }, [])

  function handleLogout() {
    localStorage.removeItem('accessToken')
    setIsLoggedIn(false)
    showToast('Logged out successfully', 'success')
    window.dispatchEvent(new Event('authChange'))
    router.push('/')
  }

  return (
    <header className="header">
      <div className="header-content">
        <h1>Task Dashboard</h1>
        <div className="header-actions">
          {!isLoggedIn ? (
            <>
              <Link href="/auth/login"><button className="btn-secondary">Login</button></Link>
              <Link href="/auth/register"><button className="btn-primary">Register</button></Link>
            </>
          ) : (
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          )}
        </div>
      </div>
    </header>
  )
}
