'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { showToast } from '../../components/Toast'

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export default function LoginPage(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const router = useRouter()

  async function submit(e:any){
    e.preventDefault()
    
    if (!email || !password) {
      showToast('Email and password are required', 'error')
      return
    }
    
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address', 'error')
      return
    }
    
    const res = await fetch('http://localhost:4000/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password}),credentials:'include'})
    if(res.ok){
      const data = await res.json()
      localStorage.setItem('accessToken', data.accessToken)
      window.dispatchEvent(new Event('authChange'))
      showToast('Logged in successfully!', 'success')
      router.push('/')
    } else {
      showToast('Login failed. Please check your credentials.', 'error')
    }
  }

  return (
    <div className="container">
      <div className="auth-form">
        <h2>Login to Your Account</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn-submit">Login</button>
        </form>
        <p className="auth-link">Don't have an account? <a href="/auth/register">Register here</a></p>
      </div>
    </div>
  )
}
