import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { validatePhone, validateEmail } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { User } from '@/types'

interface AuthCredentials {
  phone?: string
  email?: string
  password?: string
  name?: string
}

export function useAuth() {
  const [loading, setLoading] = useState(false)
  const { setUser, logout } = useAuthStore()
  const { addNotification } = useUIStore()

  const sendOTP = async (phone: string) => {
    setLoading(true)
    try {
      if (!validatePhone(phone)) {
        throw new Error('Please enter a valid 10-digit mobile number')
      }

      const { error } = await supabase.auth.signInWithOtp({
        phone: `+91${phone}`,
      })

      if (error) throw error

      addNotification({
        type: 'success',
        title: 'OTP Sent',
        message: `Verification code sent to +91${phone}`,
        duration: 5000,
      })

      return { success: true }
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Failed to send OTP',
        message: error.message || 'Something went wrong',
        duration: 5000,
      })
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async (phone: string, otp: string, name?: string) => {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: `+91${phone}`,
        token: otp,
        type: 'sms',
      })

      if (error) throw error

      if (data.user) {
        // Check if user exists in our users table
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .single()

        if (!existingUser) {
          // Create user record
          const { data: newUser, error: insertError } = await supabase
            .from('users')
            .insert({
              id: data.user.id,
              phone,
              name: name || data.user.user_metadata?.name || '',
            })
            .select()
            .single()

          if (insertError) throw insertError
          setUser(newUser)
        } else {
          setUser(existingUser)
        }

        addNotification({
          type: 'success',
          title: 'Login Successful',
          message: 'Welcome back!',
          duration: 3000,
        })
      }

      return { success: true }
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Verification Failed',
        message: error.message || 'Invalid OTP',
        duration: 5000,
      })
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const signInWithGoogle = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) throw error
      return { success: true }
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Google Sign-In Failed',
        message: error.message || 'Something went wrong',
        duration: 5000,
      })
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      logout()
      addNotification({
        type: 'info',
        title: 'Logged Out',
        message: 'You have been logged out successfully',
        duration: 3000,
      })

      return { success: true }
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Logout Failed',
        message: error.message || 'Something went wrong',
        duration: 5000,
      })
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates: Partial<Pick<User, 'name' | 'email' | 'city'>>) => {
    setLoading(true)
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) throw new Error('User not authenticated')

      // Validate email if provided
      if (updates.email && !validateEmail(updates.email)) {
        throw new Error('Please enter a valid email address')
      }

      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', authUser.id)
        .select()
        .single()

      if (error) throw error

      setUser(data)
      addNotification({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile has been updated successfully',
        duration: 3000,
      })

      return { success: true, data }
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: error.message || 'Something went wrong',
        duration: 5000,
      })
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    sendOTP,
    verifyOTP,
    signInWithGoogle,
    signOut,
    updateProfile,
  }
}