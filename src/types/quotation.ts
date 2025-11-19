export interface RoomCustomization {
  room_id: string
  room_name: string
  area: number // sqft
  materials: {
    flooring?: MaterialSelection
    walls?: MaterialSelection
    ceiling?: MaterialSelection
    electrical?: MaterialSelection
    doors?: MaterialSelection
    windows?: MaterialSelection
    kitchen_cabinets?: MaterialSelection
    kitchen_countertop?: MaterialSelection
    bathroom_fixtures?: MaterialSelection
    [key: string]: MaterialSelection | undefined
  }
  total_cost: number
}

export interface MaterialSelection {
  material_id: string
  material_name: string
  price_per_unit: number
  quantity_needed: number
  total_cost: number
  labor_percentage: number
  labor_cost: number
}

export interface AddOn {
  id: string
  name: string
  description: string
  price: number
  items: AddOnItem[]
  image?: string
  popular?: boolean
  category?: 'smart_home' | 'lighting' | 'kitchen' | 'furniture' | 'appliances' | 'landscaping'
}

export interface AddOnItem {
  name: string
  description?: string
  quantity: number
  specifications?: Record<string, any>
}

export interface Quotation {
  id: string
  user_id?: string
  flat_id: string
  quotation_number: string // QT-YYYYMMDD-XXXX
  customization_data: RoomCustomization[]
  add_ons: AddOn[]
  base_flat_price: number
  interior_cost: number
  add_ons_cost: number
  labor_cost: number
  gst_flat: number
  gst_interior: number
  total_amount: number
  status: 'draft' | 'saved' | 'shared' | 'converted'
  valid_until: string
  created_at: string
}

export interface Lead {
  id: string
  quotation_id?: string
  name: string
  email?: string
  phone: string
  preferred_contact_time?: string
  site_visit_date?: string
  site_visit_time?: string
  status: 'new' | 'contacted' | 'site_visit_scheduled' | 'site_visit_completed' | 'negotiation' | 'won' | 'lost'
  assigned_agent_id?: string
  notes?: LeadNote[]
  priority: 'low' | 'medium' | 'high'
  created_at: string
}

export interface LeadNote {
  id: string
  content: string
  created_by: string
  created_at: string
  type: 'call' | 'email' | 'note' | 'visit' | 'sms'
}

export type PackageType = 'basic' | 'moderate' | 'premium'

export interface PriceBreakdown {
  base_flat_price: number
  interior_cost: number
  add_ons_cost: number
  labor_cost: number
  subtotal: number
  gst_flat: number
  gst_interior: number
  gst_total: number
  grand_total: number
}