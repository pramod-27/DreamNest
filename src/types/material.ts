export interface Material {
  id: string
  name: string
  category: 'flooring' | 'walls' | 'ceiling' | 'electrical' | 'kitchen' | 'bathroom' | 'doors' | 'windows' | 'wardrobes' | 'other'
  subcategory?: string
  brand?: string
  price_per_unit: number
  unit_type: 'sqft' | 'piece' | 'running_ft' | 'box'
  package_tier: 'basic' | 'moderate' | 'premium'
  description?: string
  specifications?: Record<string, any>
  images?: string[]
  popularity_score?: number
  warranty_years?: number
  in_stock: boolean
  created_at: string
}