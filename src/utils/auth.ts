const PROFILE_URL = import.meta.env.VITE_PROFILE_URL
const SELF_URL = import.meta.env.VITE_SELF_URL

export const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('token')
  
  if (!token) {
    console.warn('⚠️ No token found, redirecting to login...')
    goToLogin()
    return {}
  }

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}

const goToLogin = () => {
  // Parameter 'redirect' untuk redirect balik ke b.com setelah login
  window.location.href = `${PROFILE_URL}/login?redirect=${encodeURIComponent(SELF_URL)}`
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

// ✅ ADD: Function untuk setup auth callback handler
export const setupAuthCallback = (redirectToBillFE: boolean = true) => {
  try {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    const userJson = params.get('user')
    const redirect = params.get('redirect')

    console.log('🔐 Auth callback detected:', {
      hasToken: !!token,
      hasUser: !!userJson,
      redirect
    })

    if (token && userJson) {
      try {
        const user = JSON.parse(decodeURIComponent(userJson))

        // ✅ Store token & user (tanpa di URL)
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))

        console.log('✅ Auth data stored successfully')

        // ✅ Clear URL params
        window.history.replaceState({}, document.title, window.location.pathname)

        // ✅ Redirect ke target page
        if (redirect) {
          const targetUrl = decodeURIComponent(redirect)
          
          // ✅ Jika redirect ke /bills, pindah ke Bill FE
          if (redirectToBillFE && targetUrl.startsWith('/bills')) {
            const billFEUrl = import.meta.env.VITE_BILL_FE || 'http://localhost:5175'
            const billFERedirectUrl = `${billFEUrl}${targetUrl}`
            console.log('🔄 Redirecting to Bill FE:', billFERedirectUrl)
            window.location.href = billFERedirectUrl
          } else {
            console.log('🔄 Redirecting to:', targetUrl)
            window.location.href = targetUrl
          }
        } else {
          window.location.href = '/'
        }

      } catch (parseError) {
        console.error('❌ Error parsing auth data:', parseError)
        window.location.href = '/login'
      }
    }

  } catch (error) {
    console.error('❌ Auth callback error:', error)
  }
}