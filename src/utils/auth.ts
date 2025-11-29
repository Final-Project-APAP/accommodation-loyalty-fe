export const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('token')
  
  if (!token) {
    console.warn('⚠️ No token found, redirecting to login...')
    window.location.href = '/login'
    return {}
  }

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}

export const getUser = () => {
  try {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  } catch (err) {
    console.error('❌ Error parsing user data:', err)
    return null
  }
}

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('token')
}

export const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.href = '/login'
}