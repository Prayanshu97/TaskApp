'use client'
import { useState, useEffect } from 'react'
import { showToast } from './components/Toast'

export default function Page() {
  const [tasks, setTasks] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [filter, setFilter] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('accessToken')
      setIsLoggedIn(!!token)
      if (token) load()
    }
    
    checkAuth()
    window.addEventListener('authChange', checkAuth)
    
    return () => window.removeEventListener('authChange', checkAuth)
  }, [])

  async function load() {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      setIsLoggedIn(false)
      return setTasks([])
    }
    setIsLoggedIn(true)

    let url = `http://localhost:4000/tasks?limit=20&search=${encodeURIComponent(search)}`
    if (filter) url += `&status=${filter}`

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
    if (res.ok) {
      const data = await res.json()
      setTasks(data.items || [])
    } else if (res.status === 401) {
      // Try to refresh token
      const refreshRes = await fetch('http://localhost:4000/auth/refresh', { method: 'POST', credentials: 'include' })
      if (refreshRes.ok) {
        const newToken = (await refreshRes.json()).accessToken
        if (newToken) {
          localStorage.setItem('accessToken', newToken)
          load()
        }
      }
    }
  }

  function handleSearch() {
    setSearch(searchInput)
  }

  async function createTask() {
    if (!newTitle.trim()) {
      showToast('Task title is required', 'error')
      return
    }
    const token = localStorage.getItem('accessToken')
    if (!token) return
    const res = await fetch('http://localhost:4000/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      credentials: 'include',
      body: JSON.stringify({ title: newTitle, description: newDesc }),
    })
    if (res.ok) {
      setNewTitle('')
      setNewDesc('')
      showToast('Task created successfully', 'success')
      load()
    } else {
      showToast('Failed to create task', 'error')
    }
  }

  async function updateTask() {
    if (!editId) return
    if (!editTitle.trim()) {
      showToast('Task title is required', 'error')
      return
    }
    const token = localStorage.getItem('accessToken')
    if (!token) return
    const res = await fetch(`http://localhost:4000/tasks/${editId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      credentials: 'include',
      body: JSON.stringify({ title: editTitle, description: editDesc }),
    })
    if (res.ok) {
      setEditId(null)
      setEditTitle('')
      setEditDesc('')
      showToast('Task updated successfully', 'success')
      load()
    } else {
      showToast('Failed to update task', 'error')
    }
  }

  async function deleteTask(id: number) {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    const res = await fetch(`http://localhost:4000/tasks/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
    if (res.ok) {
      showToast('Task deleted successfully', 'success')
      load()
    } else {
      showToast('Failed to delete task', 'error')
    }
  }

  async function toggleTask(id: number) {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    const res = await fetch(`http://localhost:4000/tasks/${id}/toggle`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
    if (res.ok) {
      showToast('Task status updated', 'success')
      load()
    } else {
      showToast('Failed to update task status', 'error')
    }
  }

  useEffect(() => { load() }, [search, filter])

  return (
    <div className="container">
      {isLoggedIn && (
        <div className="search-panel">
          <div className="search-controls">
            <div className="search-box">
              <input 
                placeholder="Search tasks by title..." 
                value={searchInput} 
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      )}

      {isLoggedIn && (
        <>
          <h2>Add Task</h2>
          <div className="add-task-form">
            <input placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            <input placeholder="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
            <button onClick={createTask}>Add</button>
          </div>
        </>
      )}

      {editId && (
        <div style={{ marginBottom: 16, padding: 8, border: '1px solid blue' }}>
          <h3>Edit Task</h3>
          <input placeholder="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
          <input placeholder="Description" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
          <button onClick={updateTask}>Save</button>
          <button onClick={() => setEditId(null)}>Cancel</button>
        </div>
      )}

      {!isLoggedIn ? (
        <p>Please login to view your tasks.</p>
      ) : tasks.length === 0 ? (
        <p>No tasks found. Create one to get started!</p>
      ) : (
        tasks.map(t => (
          <div className="task" key={t.id}>
            <h3 style={{ textDecoration: t.completed ? 'line-through' : 'none' }}>{t.title}</h3>
            <p>{t.description}</p>
            <button onClick={() => toggleTask(t.id)}>Toggle</button>
            <button onClick={() => { setEditId(t.id); setEditTitle(t.title); setEditDesc(t.description || '') }}>Edit</button>
            <button onClick={() => deleteTask(t.id)}>Delete</button>
          </div>
        ))
      )}
    </div>
  )
}
