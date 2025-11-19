'use client'

import * as React from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/uiStore'
import { Button } from './button'
import { useEffect } from 'react'

export interface ToastProps {
  id: string
  title?: string
  message?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
}

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const toastStyles = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
}

const iconStyles = {
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
}

export function Toast({ id, title, message, type = 'info', duration = 5000, action }: ToastProps) {
  const { removeNotification } = useUIStore()
  const [visible, setVisible] = React.useState(false)
  const [progress, setProgress] = React.useState(100)

  const Icon = toastIcons[type]

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setVisible(true), 10)

    // Auto-dismiss after duration
    const dismissTimer = setTimeout(() => {
      setVisible(false)
      setTimeout(() => removeNotification(id), 300)
    }, duration)

    // Progress bar animation
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - 100 / (duration / 100)))
    }, 100)

    return () => {
      clearTimeout(timer)
      clearTimeout(dismissTimer)
      clearInterval(progressInterval)
    }
  }, [id, duration, removeNotification])

  return (
    <div
      className={cn(
        'relative max-w-sm w-full rounded-lg border p-4 shadow-lg transition-all duration-300 ease-in-out transform',
        toastStyles[type],
        visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      )}
    >
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 h-1 bg-gray-200 rounded-t-lg overflow-hidden">
        <div
          className={cn('h-full transition-all duration-100 ease-linear', iconStyles[type])}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-start space-x-3">
        <Icon className={cn('h-5 w-5 flex-shrink-0 mt-0.5', iconStyles[type])} />

        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="text-sm font-semibold mb-1">{title}</h4>
          )}
          {message && (
            <p className="text-sm leading-relaxed opacity-90">{message}</p>
          )}

          {action && (
            <div className="mt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={action.onClick}
                className="h-auto p-0 text-xs font-medium underline-offset-4 hover:underline"
              >
                {action.label}
              </Button>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setVisible(false)
            setTimeout(() => removeNotification(id), 300)
          }}
          className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

export function ToastContainer() {
  const { notifications } = useUIStore()

  if (notifications.length === 0) return null

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col space-y-3 pointer-events-none">
      {notifications.map((notification) => (
        <div key={notification.id} className="pointer-events-auto">
          <Toast {...notification} />
        </div>
      ))}
    </div>
  )
}