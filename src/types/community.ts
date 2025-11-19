export interface Community {
  id: string
  name: string
  description?: string
  location: string
  city: string
  state: string
  pincode: string
  rera_number?: string
  developer_name?: string
  possession_date?: string
  status: 'active' | 'inactive' | 'upcoming'
  featured_image?: string
  master_plan_image?: string
  price_range_min?: number
  price_range_max?: number
  total_towers?: number
  total_flats?: number
  created_at: string
  updated_at: string
}

export interface Tower {
  id: string
  community_id: string
  name: string
  total_floors: number
  flats_per_floor: number
  tower_type: 'residential' | 'commercial' | 'mixed'
  status: 'available' | 'sold_out' | 'upcoming'
  created_at: string
}

export interface Flat {
  id: string
  tower_id: string
  flat_number: string
  floor_number: number
  bhk_type: number // 1, 2, 3, 4, 5
  carpet_area: number // sqft
  built_up_area?: number
  super_built_up_area?: number
  base_price: number
  price_per_sqft: number
  facing: 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'
  corner_flat: boolean
  balconies: number
  parking_covered: number
  parking_open: number
  status: 'available' | 'reserved' | 'sold'
  floor_plan_image?: string
  images?: string[]
  created_at: string
}