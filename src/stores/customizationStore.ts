import { create } from 'zustand'
import { Flat, RoomCustomization, MaterialSelection, AddOn, PackageType, PriceBreakdown } from '@/types'

interface CustomizationState {
  selectedFlat: Flat | null
  selectedPackage: PackageType
  roomCustomizations: Record<string, RoomCustomization>
  selectedAddOns: AddOn[]
  isCustomizing: boolean
  autoSaveEnabled: boolean

  // Actions
  setSelectedFlat: (flat: Flat | null) => void
  setSelectedPackage: (packageType: PackageType) => void
  updateRoomCustomization: (roomId: string, customization: RoomCustomization) => void
  updateMaterialSelection: (roomId: string, category: string, material: MaterialSelection) => void
  addAddOn: (addOn: AddOn) => void
  removeAddOn: (addOnId: string) => void
  clearCustomization: () => void
  calculatePrice: () => PriceBreakdown
  setAutoSaveEnabled: (enabled: boolean) => void
  saveProgress: () => Promise<void>
  loadProgress: (quotationId?: string) => Promise<void>
}

export const useCustomizationStore = create<CustomizationState>((set, get) => ({
  selectedFlat: null,
  selectedPackage: 'moderate',
  roomCustomizations: {},
  selectedAddOns: [],
  isCustomizing: false,
  autoSaveEnabled: true,

  setSelectedFlat: (flat) => set({ selectedFlat: flat }),

  setSelectedPackage: (packageType) => set({ selectedPackage: packageType }),

  updateRoomCustomization: (roomId, customization) =>
    set((state) => ({
      roomCustomizations: {
        ...state.roomCustomizations,
        [roomId]: customization,
      },
    })),

  updateMaterialSelection: (roomId, category, material) =>
    set((state) => {
      const currentRoom = state.roomCustomizations[roomId] || {
        room_id: roomId,
        room_name: '',
        area: 0,
        materials: {},
        total_cost: 0,
      }

      const updatedRoom = {
        ...currentRoom,
        materials: {
          ...currentRoom.materials,
          [category]: material,
        },
      }

      return {
        roomCustomizations: {
          ...state.roomCustomizations,
          [roomId]: updatedRoom,
        },
      }
    }),

  addAddOn: (addOn) =>
    set((state) => {
      const exists = state.selectedAddOns.find((item) => item.id === addOn.id)
      if (exists) return state

      return {
        selectedAddOns: [...state.selectedAddOns, addOn],
      }
    }),

  removeAddOn: (addOnId) =>
    set((state) => ({
      selectedAddOns: state.selectedAddOns.filter((addOn) => addOn.id !== addOnId),
    })),

  clearCustomization: () =>
    set({
      selectedFlat: null,
      selectedPackage: 'moderate',
      roomCustomizations: {},
      selectedAddOns: [],
      isCustomizing: false,
    }),

  calculatePrice: () => {
    const state = get()
    if (!state.selectedFlat) {
      return {
        base_flat_price: 0,
        interior_cost: 0,
        add_ons_cost: 0,
        labor_cost: 0,
        subtotal: 0,
        gst_flat: 0,
        gst_interior: 0,
        gst_total: 0,
        grand_total: 0,
      }
    }

    const base_flat_price = state.selectedFlat.base_price

    // Calculate interior cost from room customizations
    const interior_cost = Object.values(state.roomCustomizations).reduce(
      (total, room) => total + room.total_cost,
      0
    )

    // Calculate add-ons cost
    const add_ons_cost = state.selectedAddOns.reduce((total, addOn) => total + addOn.price, 0)

    // Labor cost is typically 7.5% of interior cost
    const labor_cost = Math.round(interior_cost * 0.075)

    const subtotal = base_flat_price + interior_cost + add_ons_cost + labor_cost

    // GST calculations
    const gst_flat = Math.round(base_flat_price * 0.05) // 5% GST on flat
    const gst_interior = Math.round((interior_cost + add_ons_cost + labor_cost) * 0.18) // 18% GST on interior
    const gst_total = gst_flat + gst_interior

    const grand_total = subtotal + gst_total

    return {
      base_flat_price,
      interior_cost,
      add_ons_cost,
      labor_cost,
      subtotal,
      gst_flat,
      gst_interior,
      gst_total,
      grand_total,
    }
  },

  setAutoSaveEnabled: (enabled) => set({ autoSaveEnabled: enabled }),

  saveProgress: async () => {
    // This would be implemented with actual API call
    console.log('Saving progress...')
  },

  loadProgress: async (quotationId?: string) => {
    // This would be implemented with actual API call
    console.log('Loading progress...')
  },
}))