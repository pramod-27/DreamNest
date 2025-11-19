export interface User {
  id: string
  name?: string
  email?: string
  phone: string
  city?: string
  preferences?: Record<string, any>
  created_at: string
}