export * from './auth'
export * from './community'
export * from './material'
export * from './quotation'

// Common types
export interface ApiResponse<T> {
  data?: T
  error?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  total_pages: number
}

export interface FilterOptions {
  search?: string
  location?: string[]
  price_min?: number
  price_max?: number
  bhk_type?: number[]
  amenities?: string[]
  possession_status?: 'ready' | 'under_construction' | 'all'
}

export interface FlatFilters extends FilterOptions {
  community_id?: string
  tower_id?: string
  floor_min?: number
  floor_max?: number
  area_min?: number
  area_max?: number
  facing?: string[]
  corner_flat?: boolean
  balconies?: number[]
  parking_min?: number
  availability?: 'available' | 'all'
}

export interface MaterialFilters {
  category?: string
  subcategory?: string
  brand?: string
  package_tier?: string[]
  price_min?: number
  price_max?: number
  in_stock?: boolean
  search?: string
}