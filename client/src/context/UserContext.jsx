import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from '@clerk/clerk-react'

const UserContext = createContext(null)

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const { getToken } = useAuth()

  const fetchCurrentUser = useCallback(async () => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/data`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setCurrentUser(data.user)
    } catch (err) {
      console.error('Failed to fetch current user:', err)
    }
  }, [getToken])

  useEffect(() => {
    fetchCurrentUser()
  }, [fetchCurrentUser])

  return (
    <UserContext.Provider value={{ currentUser, fetchCurrentUser }}>
      {children}
    </UserContext.Provider>
  )
}

export const useCurrentUser = () => useContext(UserContext)
