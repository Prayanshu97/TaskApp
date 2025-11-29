'use client'

let toastTimeout: NodeJS.Timeout | null = null

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  const existing = document.getElementById('toast-notification')
  if (existing) existing.remove()
  if (toastTimeout) clearTimeout(toastTimeout)
  const toast = document.createElement('div')
  toast.id = 'toast-notification'
  toast.className = `toast toast-${type}`
  toast.textContent = message
  document.body.appendChild(toast)
  setTimeout(() => toast.classList.add('show'), 10)
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show')
    setTimeout(() => toast.remove(), 300)
  }, 3000)
}
