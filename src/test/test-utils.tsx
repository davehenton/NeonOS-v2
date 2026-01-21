import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { AppProvider } from '../state';

// Custom render function that wraps components with AppProvider
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return <AppProvider>{children}</AppProvider>;
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything from testing-library
export * from '@testing-library/react';
export { customRender as render };

// Helper to create mock inventory items
export const createMockInventoryItem = (overrides = {}) => ({
  id: `item-${Date.now()}`,
  sku: 'TEST-SKU-001',
  name: 'Test Item',
  description: 'Test description',
  categoryId: 'cat-controllers',
  locationId: 'loc-warehouse',
  quantity: 10,
  availableQuantity: 10,
  unit: 'each' as const,
  rentalRate: { amount: 100, currency: 'USD' as const },
  rentalPeriod: 'day' as const,
  images: [],
  primaryImage: null,
  assignedTo: null,
  createdAt: new Date().toISOString(),
  createdBy: 'user-kenny',
  lastModified: new Date().toISOString(),
  lastModifiedBy: 'user-kenny',
  tags: ['test'],
  customFields: {},
  barcodes: ['TEST-BARCODE-001'],
  binCode: 'A1',
  ...overrides,
});

// Helper to create mock user
export const createMockUser = (overrides = {}) => ({
  id: `user-${Date.now()}`,
  googleId: 'google-test',
  email: 'test@test.com',
  name: 'Test User',
  avatar: 'https://example.com/avatar.png',
  role: 'staff' as const,
  permissions: [] as const,
  status: 'active' as const,
  requestedPermissions: [] as const,
  createdAt: new Date().toISOString(),
  lastLoginAt: new Date().toISOString(),
  ...overrides,
});

// Helper to create mock rental
export const createMockRental = (overrides = {}) => ({
  id: `rental-${Date.now()}`,
  customerName: 'Test Customer',
  customerEmail: 'customer@test.com',
  customerPhone: '555-555-5555',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  actualReturnDate: null,
  items: [],
  totalCost: { amount: 0, currency: 'USD' as const },
  depositAmount: { amount: 0, currency: 'USD' as const },
  depositReturned: false,
  paymentStatus: 'unpaid' as const,
  status: 'draft' as const,
  notes: null,
  internalNotes: null,
  createdAt: new Date().toISOString(),
  createdBy: 'user-kenny',
  lastModified: new Date().toISOString(),
  lastModifiedBy: 'user-kenny',
  ...overrides,
});

// Helper to create mock job
export const createMockJob = (overrides = {}) => ({
  id: `job-${Date.now()}`,
  type: 'rental' as const,
  name: 'Test Job',
  status: 'planning' as const,
  startDate: new Date().toISOString().split('T')[0],
  items: [],
  createdBy: 'user-kenny',
  createdAt: new Date().toISOString(),
  lastModified: new Date().toISOString(),
  lastModifiedBy: 'user-kenny',
  ...overrides,
});

// Helper to create mock time entry
export const createMockTimeEntry = (overrides = {}) => ({
  id: `time-${Date.now()}`,
  userId: 'user-kenny',
  clockIn: new Date().toISOString(),
  date: new Date().toISOString().split('T')[0],
  ...overrides,
});
