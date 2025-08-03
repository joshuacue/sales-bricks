import { Addon, ADDONS } from '../constants/addons'

export interface AddonItem {
  addonId: string
  name: string
  qty: number
  unitPrice: number
}

export function updateAddonQuantity(
  addons: AddonItem[],
  addonId: string,
  name: string,
  unitPrice: number,
  qty: number
): AddonItem[] {
  if (qty <= 0) {
    return addons.filter(a => a.addonId !== addonId)
  } else {
    const existingIndex = addons.findIndex(a => a.addonId === addonId)
    if (existingIndex >= 0) {
      return addons.map(addon =>
        addon.addonId === addonId ? { ...addon, qty } : addon
      )
    } else {
      return [...addons, { addonId, name, qty, unitPrice }]
    }
  }
}

export function getAddonQuantity(addons: AddonItem[], addonId: string): number {
  const addon = addons.find(a => a.addonId === addonId)
  return addon ? addon.qty : 0
}

export function calculateAddonTotal(addons: AddonItem[]): number {
  return addons.reduce((total, addon) => total + (addon.qty * addon.unitPrice), 0)
}

export function getAddonById(addonId: string): Addon | undefined {
  return ADDONS.find(addon => addon.id === addonId)
} 