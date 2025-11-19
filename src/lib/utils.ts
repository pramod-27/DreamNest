import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { MaterialSelection } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format currency to Indian Rupees
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format large numbers in lakhs/crores
export function formatIndianCurrency(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)}Cr`
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`
  } else {
    return formatCurrency(amount)
  }
}

// Generate unique IDs
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

// Calculate material cost with labor
export function calculateMaterialCost(
  materialPrice: number,
  quantity: number,
  laborPercentage: number
): MaterialSelection {
  const materialCost = materialPrice * quantity
  const laborCost = Math.round(materialCost * (laborPercentage / 100))
  const totalCost = materialCost + laborCost

  return {
    material_id: '',
    material_name: '',
    price_per_unit: materialPrice,
    quantity_needed: quantity,
    total_cost: totalCost,
    labor_percentage: laborPercentage,
    labor_cost: laborCost,
  }
}

// Get labor percentage by material category
export function getLaborPercentage(category: string): number {
  const laborPercentages: Record<string, number> = {
    flooring: 15,
    walls: 20,
    ceiling: 25,
    electrical: 30,
    kitchen_cabinets: 15,
    bathroom_fixtures: 20,
    doors: 25,
    windows: 25,
  }

  return laborPercentages[category] || 20
}

// Calculate GST
export function calculateGST(flatPrice: number, interiorCost: number, addOnsCost: number): {
  gstFlat: number
  gstInterior: number
  totalGST: number
} {
  const gstFlat = Math.round(flatPrice * 0.05) // 5% on flat
  const gstInterior = Math.round((interiorCost + addOnsCost) * 0.18) // 18% on interior
  const totalGST = gstFlat + gstInterior

  return {
    gstFlat,
    gstInterior,
    totalGST,
  }
}

// Format date
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

// Format date time
export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

// Get initials from name
export function getInitials(name?: string): string {
  if (!name) return 'U'
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// Validate phone number (Indian)
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

// Validate email
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Generate quotation number
export function generateQuotationNumber(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `QT-${dateStr}-${random}`
}

// Calculate room areas by BHK type
export function getRoomAreas(bhkType: number): Record<string, number> {
  const standardAreas: Record<number, Record<string, number>> = {
    1: {
      'Living Room': 120,
      'Bedroom': 100,
      'Kitchen': 50,
      'Bathroom': 35,
      'Balcony': 40,
    },
    2: {
      'Living Room': 150,
      'Master Bedroom': 130,
      'Bedroom 2': 110,
      'Kitchen': 70,
      'Master Bathroom': 40,
      'Common Bathroom': 35,
      'Balconies': 60,
    },
    3: {
      'Living Room': 180,
      'Dining': 80,
      'Master Bedroom': 140,
      'Bedroom 2': 120,
      'Bedroom 3': 110,
      'Kitchen': 90,
      'Master Bathroom': 45,
      'Common Bathroom': 40,
      'Balconies': 80,
      'Foyer': 35,
    },
    4: {
      'Living Room': 220,
      'Dining': 100,
      'Master Bedroom': 160,
      'Bedroom 2': 140,
      'Bedroom 3': 130,
      'Bedroom 4': 120,
      'Kitchen': 110,
      'Master Bathroom': 50,
      'Common Bathroom': 45,
      'Powder Room': 25,
      'Balconies': 100,
      'Foyer': 40,
    },
    5: {
      'Living Room': 260,
      'Dining': 120,
      'Master Bedroom': 180,
      'Bedroom 2': 160,
      'Bedroom 3': 150,
      'Bedroom 4': 140,
      'Bedroom 5': 130,
      'Kitchen': 130,
      'Master Bathroom': 55,
      'Common Bathroom': 50,
      'Powder Room': 30,
      'Balconies': 120,
      'Foyer': 45,
      'Study': 80,
    },
  }

  return standardAreas[bhkType] || standardAreas[3]
}

// Create shareable URL
export function createShareableUrl(path: string, params?: Record<string, string>): string {
  const url = new URL(path, process.env.NEXT_PUBLIC_APP_URL || window.location.origin)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })
  }

  return url.toString()
}

// Copy to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.select()

    try {
      document.execCommand('copy')
      document.body.removeChild(textArea)
      return true
    } catch (fallbackError) {
      document.body.removeChild(textArea)
      return false
    }
  }
}

// Get default package materials
export function getDefaultPackageMaterials(packageType: 'basic' | 'moderate' | 'premium'): Record<string, string> {
  const defaults = {
    basic: {
      flooring: 'Vitrified Tiles',
      walls: 'Tractor Emulsion Paint',
      ceiling: 'POP False Ceiling',
      electrical: 'Standard Switches',
      kitchen_cabinets: 'Basic Particle Board',
      bathroom_fixtures: 'Standard Sanitary Ware',
    },
    moderate: {
      flooring: 'Premium Vitrified Tiles',
      walls: 'Royale Paint',
      ceiling: 'Gypsum False Ceiling',
      electrical: 'Modular Switches',
      kitchen_cabinets: 'Plywood Cabinets',
      bathroom_fixtures: 'Designer Sanitary Ware',
    },
    premium: {
      flooring: 'Italian Marble',
      walls: 'Wallpaper or Texture Paint',
      ceiling: 'Designer False Ceiling',
      electrical: 'Premium Modular Switches',
      kitchen_cabinets: 'High-End Modular Kitchen',
      bathroom_fixtures: 'Luxury Sanitary Ware',
    },
  }

  return defaults[packageType] || defaults.moderate
}
