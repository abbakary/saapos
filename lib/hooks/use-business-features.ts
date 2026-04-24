import { useAuthStore } from '@/lib/stores/auth-store';
import type { BusinessFeatures, UnitType } from '@/lib/types';

const businessFeatureMap: Record<string, BusinessFeatures> = {
  retail: {
    supportsWeightUnit: false,
    supportsLengthUnit: false,
    supportsVolumeUnit: false,
    hasExpiryTracking: false,
    hasBatchTracking: false,
    allowsCustomPricing: false,
    hasBulkPricing: false,
    hasLogistics: false,
    hasPrepaidOrders: false,
    hasPrescriptionTracking: false,
    availableUnits: ['piece', 'box', 'pack', 'dozen'],
  },
  pharmacy: {
    supportsWeightUnit: false,
    supportsLengthUnit: false,
    supportsVolumeUnit: true,
    hasExpiryTracking: true,
    hasBatchTracking: true,
    allowsCustomPricing: false,
    hasBulkPricing: false,
    hasLogistics: false,
    hasPrepaidOrders: false,
    hasPrescriptionTracking: true,
    availableUnits: ['piece', 'box', 'pack', 'ml', 'liter'],
  },
  building: {
    supportsWeightUnit: true,
    supportsLengthUnit: true,
    supportsVolumeUnit: true,
    hasExpiryTracking: false,
    hasBatchTracking: false,
    allowsCustomPricing: true,
    hasBulkPricing: true,
    hasLogistics: true,
    hasPrepaidOrders: true,
    hasPrescriptionTracking: false,
    availableUnits: ['piece', 'kg', 'g', 'meter', 'cm', 'liter', 'box'],
  },
  wholesale: {
    supportsWeightUnit: true,
    supportsLengthUnit: false,
    supportsVolumeUnit: true,
    hasExpiryTracking: false,
    hasBatchTracking: true,
    allowsCustomPricing: true,
    hasBulkPricing: true,
    hasLogistics: true,
    hasPrepaidOrders: true,
    hasPrescriptionTracking: false,
    availableUnits: ['piece', 'kg', 'liter', 'box', 'pack', 'dozen'],
  },
};

export function useBusinessFeatures(): BusinessFeatures & { businessType: string | null } {
  const company = useAuthStore((state) => state.company);
  const businessType = company?.type ?? 'retail';
  
  const features = businessFeatureMap[businessType] ?? businessFeatureMap.retail;
  
  return {
    ...features,
    businessType,
  };
}

export function getUnitLabel(unit: UnitType): string {
  const labels: Record<UnitType, string> = {
    piece: 'pcs',
    kg: 'kg',
    g: 'g',
    meter: 'm',
    cm: 'cm',
    liter: 'L',
    ml: 'ml',
    box: 'box',
    pack: 'pack',
    dozen: 'dz',
  };
  return labels[unit] || unit;
}

export function getUnitFullName(unit: UnitType): string {
  const names: Record<UnitType, string> = {
    piece: 'Pieces',
    kg: 'Kilograms',
    g: 'Grams',
    meter: 'Meters',
    cm: 'Centimeters',
    liter: 'Liters',
    ml: 'Milliliters',
    box: 'Boxes',
    pack: 'Packs',
    dozen: 'Dozens',
  };
  return names[unit] || unit;
}
