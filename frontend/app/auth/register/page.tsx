'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { showToast } from '../../components/Toast'

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export default function RegisterPage(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const router = useRouter()
  
  async function submit(e:any){
    e.preventDefault();
    
    if (!email || !password) {
      showToast('Email and password are required', 'error')
      return
    }
    
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address', 'error')
      return
    }
    
    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error')
      return
    }
    
    const res = await fetch('http://localhost:4000/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})})
    if(res.ok){
      showToast('Registration successful! Please login.', 'success')
      router.push('/auth/login')
    } else {
      const data = await res.json()
      showToast(data.message || 'Registration failed', 'error')
    }
  }

  return (
    <div className="container">
      <div className="auth-form">
        <h2>Create New Account</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Minimum 6 characters" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn-submit">Register</button>
        </form>
        <p className="auth-link">Already have an account? <a href="/auth/login">Login here</a></p>
      </div>
    </div>
  )
}
