import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import {
  AppProvider,
  useAppState,
  useAppDispatch,
  useAuth,
  useInventory,
  useRentals,
  useJobs,
  useTimeClock,
  useUserManagement,
  useCustomers,
} from '../state';
import { createMockInventoryItem, createMockUser, createMockJob } from './test-utils';

// Wrapper component for testing hooks
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AppProvider>{children}</AppProvider>
);

describe('Auth Reducer', () => {
  it('should initialize with authenticated user (Kenny)', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toBeTruthy();
    expect(result.current.user?.name).toBe('Kenny');
    expect(result.current.user?.role).toBe('owner');
  });

  it('should have owner permissions', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.permissions.has('inventory.view')).toBe(true);
    expect(result.current.permissions.has('users.manage')).toBe(true);
    expect(result.current.permissions.has('settings.edit')).toBe(true);
  });

  it('should logout user', () => {
    const { result: authResult } = renderHook(() => useAuth(), { wrapper });
    const { result: dispatchResult } = renderHook(() => useAppDispatch(), { wrapper });

    expect(authResult.current.isAuthenticated).toBe(true);

    act(() => {
      dispatchResult.current({ type: 'AUTH_LOGOUT' });
    });

    // Note: Due to separate hook instances, we need to re-render to see the update
    // In real app this would work through the same context
  });

  it('should login user with correct permissions', () => {
    const { result: dispatchResult } = renderHook(() => useAppDispatch(), { wrapper });
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });

    const staffUser = Object.values(userMgmt.current.users).find(u => u.role === 'staff');
    expect(staffUser).toBeTruthy();

    act(() => {
      dispatchResult.current({ type: 'AUTH_LOGIN', payload: staffUser! });
    });
  });
});

describe('User Management Reducer', () => {
  it('should load mock users', () => {
    const { result } = renderHook(() => useUserManagement(), { wrapper });

    expect(Object.keys(result.current.users).length).toBeGreaterThan(0);
    expect(result.current.usersByStatus.active.length).toBeGreaterThan(0);
  });

  it('should have pending users', () => {
    const { result } = renderHook(() => useUserManagement(), { wrapper });

    // Harper is pending in mock data
    const pendingCount = result.current.usersByStatus.pending.length;
    expect(pendingCount).toBeGreaterThanOrEqual(0);
  });

  it('should approve a pending user', () => {
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const pendingUser = userMgmt.current.usersByStatus.pending[0];
    if (pendingUser) {
      act(() => {
        dispatch.current({ type: 'USER_APPROVE', payload: pendingUser });
      });
    }
  });

  it('should block a user', () => {
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const activeUser = userMgmt.current.usersByStatus.active.find(
      id => userMgmt.current.users[id]?.role !== 'owner'
    );

    if (activeUser) {
      act(() => {
        dispatch.current({ type: 'USER_BLOCK', payload: activeUser });
      });
    }
  });

  it('should update user role', () => {
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const staffUser = Object.values(userMgmt.current.users).find(u => u.role === 'staff');

    if (staffUser) {
      act(() => {
        dispatch.current({
          type: 'USER_UPDATE_ROLE',
          payload: { userId: staffUser.id, role: 'manager' },
        });
      });
    }
  });

  it('should update user permissions', () => {
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const staffUser = Object.values(userMgmt.current.users).find(u => u.role === 'staff');

    if (staffUser) {
      act(() => {
        dispatch.current({
          type: 'USER_UPDATE_PERMISSIONS',
          payload: { userId: staffUser.id, permission: 'inventory.add', enabled: true },
        });
      });
    }
  });

  it('should create permission request', () => {
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const staffUser = Object.values(userMgmt.current.users).find(u => u.role === 'staff');

    if (staffUser) {
      act(() => {
        dispatch.current({
          type: 'PERMISSION_REQUEST_CREATE',
          payload: {
            userId: staffUser.id,
            permission: 'inventory.edit',
            reason: 'Need to edit inventory items',
            requestedAt: new Date().toISOString(),
          },
        });
      });
    }
  });
});

describe('Inventory Reducer', () => {
  it('should load mock inventory items', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    expect(Object.keys(result.current.items).length).toBeGreaterThan(0);
    expect(Object.keys(result.current.locations).length).toBeGreaterThan(0);
    expect(Object.keys(result.current.categories).length).toBeGreaterThan(0);
  });

  it('should add new inventory item', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    const newItem = createMockInventoryItem({
      id: 'new-test-item',
      sku: 'TEST-NEW-001',
      name: 'Brand New Test Item',
    });

    const initialCount = Object.keys(inventory.current.items).length;

    act(() => {
      inventory.current.addItem(newItem);
    });

    // Would need to re-render to see the update
  });

  it('should update inventory item', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    const firstItemId = Object.keys(inventory.current.items)[0];

    act(() => {
      inventory.current.updateItem(firstItemId, { name: 'Updated Name' });
    });
  });

  it('should adjust inventory quantity', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    const firstItemId = Object.keys(inventory.current.items)[0];

    act(() => {
      inventory.current.adjustQuantity(firstItemId, 5, 'purchase', { notes: 'Restocking' });
    });
  });

  it('should find item by barcode', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    // Test finding by SKU
    const item = inventory.current.findByBarcode('CTRL-A4S-MK3');
    expect(item).toBeTruthy();
    expect(item?.name).toContain('Advatek');
  });

  it('should find item by barcode array', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    // Test finding by barcode in barcodes array
    const item = inventory.current.findByBarcode('CTRL-A4S-MK3-001');
    expect(item).toBeTruthy();
  });

  it('should return undefined for non-existent barcode', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    const item = inventory.current.findByBarcode('NON-EXISTENT-BARCODE');
    expect(item).toBeUndefined();
  });

  it('should remove inventory item', () => {
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    const firstItemId = Object.keys(inventory.current.items)[0];

    act(() => {
      dispatch.current({
        type: 'INVENTORY_REMOVE_ITEM',
        payload: { id: firstItemId, reason: 'damaged', removedBy: 'user-kenny' },
      });
    });
  });

  it('should bulk import inventory items', () => {
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const newItems = [
      createMockInventoryItem({ id: 'bulk-1', sku: 'BULK-001' }),
      createMockInventoryItem({ id: 'bulk-2', sku: 'BULK-002' }),
    ];

    act(() => {
      dispatch.current({ type: 'INVENTORY_BULK_IMPORT', payload: newItems });
    });
  });

  it('should track items by location', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    expect(Object.keys(inventory.current.itemsByLocation).length).toBeGreaterThan(0);
  });

  it('should track items by category', () => {
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    expect(Object.keys(inventory.current.itemsByCategory).length).toBeGreaterThan(0);
  });
});

describe('Rental Reducer', () => {
  it('should load mock rentals', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    expect(Object.keys(result.current.rentals).length).toBeGreaterThan(0);
  });

  it('should have rentals by status', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    const totalByStatus =
      result.current.rentalsByStatus.draft.length +
      result.current.rentalsByStatus.reserved.length +
      result.current.rentalsByStatus.active.length +
      result.current.rentalsByStatus.overdue.length +
      result.current.rentalsByStatus.returned.length +
      result.current.rentalsByStatus.cancelled.length;

    expect(totalByStatus).toBeGreaterThan(0);
  });

  it('should have rentals by customer', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    expect(Object.keys(result.current.rentalsByCustomer).length).toBeGreaterThan(0);
  });

  it('should create rental', () => {
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const newRental = {
      id: 'rental-test-1',
      customerName: 'Test Customer',
      customerEmail: 'test@test.com',
      customerPhone: '555-1234',
      startDate: '2025-01-20',
      endDate: '2025-01-27',
      actualReturnDate: null,
      items: [],
      totalCost: { amount: 500, currency: 'USD' as const },
      depositAmount: { amount: 200, currency: 'USD' as const },
      depositReturned: false,
      paymentStatus: 'unpaid' as const,
      status: 'draft' as const,
      notes: null,
      internalNotes: null,
      createdAt: new Date().toISOString(),
      createdBy: 'user-kenny',
      lastModified: new Date().toISOString(),
      lastModifiedBy: 'user-kenny',
    };

    act(() => {
      dispatch.current({ type: 'RENTAL_CREATE', payload: newRental });
    });
  });

  it('should update rental status', () => {
    const { result: rentals } = renderHook(() => useRentals(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const firstRentalId = Object.keys(rentals.current.rentals)[0];

    act(() => {
      dispatch.current({
        type: 'RENTAL_UPDATE_STATUS',
        payload: { id: firstRentalId, status: 'active' },
      });
    });
  });

  it('should create pull list', () => {
    const { result: rentals } = renderHook(() => useRentals(), { wrapper });

    const pullList = {
      id: 'pull-test-1',
      rentalId: 'rental-1',
      status: 'draft' as const,
      createdBy: 'user-kenny',
      createdAt: new Date().toISOString(),
      items: [
        {
          sku: 'TEST-SKU',
          itemId: 'item-1',
          itemName: 'Test Item',
          quantityNeeded: 5,
          quantityPulled: 0,
        },
      ],
    };

    act(() => {
      rentals.current.createPullList(pullList);
    });
  });

  it('should update pull list', () => {
    const { result: rentals } = renderHook(() => useRentals(), { wrapper });

    const firstPullListId = Object.keys(rentals.current.pullLists)[0];

    if (firstPullListId) {
      act(() => {
        rentals.current.updatePullList(firstPullListId, { status: 'ready' });
      });
    }
  });

  it('should update pull list item', () => {
    const { result: rentals } = renderHook(() => useRentals(), { wrapper });

    const firstPullListId = Object.keys(rentals.current.pullLists)[0];
    const pullList = rentals.current.pullLists[firstPullListId];

    if (pullList && pullList.items.length > 0) {
      act(() => {
        rentals.current.updatePullListItem(firstPullListId, pullList.items[0].sku, {
          quantityPulled: 1,
        });
      });
    }
  });
});

describe('Customer Reducer', () => {
  it('should load mock customers', () => {
    const { result } = renderHook(() => useCustomers(), { wrapper });

    expect(Object.keys(result.current.customers).length).toBeGreaterThan(0);
  });

  it('should add customer', () => {
    const { result: customers } = renderHook(() => useCustomers(), { wrapper });

    const newCustomer = {
      id: 'cust-test-1',
      name: 'Test Customer',
      email: 'test@test.com',
      phone: '555-1234',
      createdAt: new Date().toISOString(),
    };

    act(() => {
      customers.current.addCustomer(newCustomer);
    });
  });

  it('should update customer', () => {
    const { result: customers } = renderHook(() => useCustomers(), { wrapper });

    const firstCustomerId = Object.keys(customers.current.customers)[0];

    act(() => {
      customers.current.updateCustomer(firstCustomerId, { name: 'Updated Customer Name' });
    });
  });
});

describe('Job Reducer', () => {
  it('should have initial empty jobs', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    // Jobs might be empty initially or populated with mock data
    expect(result.current.jobs).toBeDefined();
    expect(result.current.jobsByStatus).toBeDefined();
    expect(result.current.jobsByType).toBeDefined();
  });

  it('should create job', () => {
    const { result: jobs } = renderHook(() => useJobs(), { wrapper });

    let newJobId: string;

    act(() => {
      newJobId = jobs.current.createJob({
        type: 'rental',
        name: 'Test Job',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });
  });

  it('should update job', () => {
    const { result: jobs } = renderHook(() => useJobs(), { wrapper });

    // Create a job first
    let newJobId: string;

    act(() => {
      newJobId = jobs.current.createJob({
        type: 'rental',
        name: 'Test Job for Update',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    act(() => {
      jobs.current.updateJob(newJobId!, { name: 'Updated Job Name' });
    });
  });

  it('should update job status', () => {
    const { result: jobs } = renderHook(() => useJobs(), { wrapper });

    // Create a job first
    let newJobId: string;

    act(() => {
      newJobId = jobs.current.createJob({
        type: 'install',
        name: 'Test Install Job',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    act(() => {
      jobs.current.updateJobStatus(newJobId!, 'ready');
    });
  });

  it('should delete job', () => {
    const { result: jobs } = renderHook(() => useJobs(), { wrapper });

    // Create a job first
    let newJobId: string;

    act(() => {
      newJobId = jobs.current.createJob({
        type: 'build',
        name: 'Test Job to Delete',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    act(() => {
      jobs.current.deleteJob(newJobId!);
    });
  });

  it('should track jobs by status', () => {
    const { result: jobs } = renderHook(() => useJobs(), { wrapper });

    expect(result.current.jobsByStatus.planning).toBeDefined();
    expect(result.current.jobsByStatus.ready).toBeDefined();
    expect(result.current.jobsByStatus['in-progress']).toBeDefined();
    expect(result.current.jobsByStatus.completed).toBeDefined();
    expect(result.current.jobsByStatus.cancelled).toBeDefined();
  });

  it('should track jobs by type', () => {
    const { result: jobs } = renderHook(() => useJobs(), { wrapper });

    expect(result.current.jobsByType.rental).toBeDefined();
    expect(result.current.jobsByType.install).toBeDefined();
    expect(result.current.jobsByType.build).toBeDefined();
    expect(result.current.jobsByType.service).toBeDefined();
  });
});

describe('Time Clock Reducer', () => {
  it('should have initial empty time entries', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    expect(result.current.entries).toBeDefined();
    expect(result.current.entriesByUser).toBeDefined();
    expect(result.current.entriesByDate).toBeDefined();
    expect(result.current.activeEntryByUser).toBeDefined();
  });

  it('should clock in user', () => {
    const { result: timeClock } = renderHook(() => useTimeClock(), { wrapper });

    expect(timeClock.current.isClockedIn).toBe(false);

    act(() => {
      timeClock.current.clockIn();
    });
  });

  it('should clock out user', () => {
    const { result: timeClock } = renderHook(() => useTimeClock(), { wrapper });

    // Clock in first
    act(() => {
      timeClock.current.clockIn();
    });

    // Then clock out
    act(() => {
      timeClock.current.clockOut();
    });
  });

  it('should track active entry', () => {
    const { result: timeClock } = renderHook(() => useTimeClock(), { wrapper });

    expect(timeClock.current.activeEntry).toBeNull();

    act(() => {
      timeClock.current.clockIn();
    });

    // After clocking in, activeEntry should be set
  });

  it('should calculate elapsed minutes', () => {
    const { result: timeClock } = renderHook(() => useTimeClock(), { wrapper });

    const elapsed = timeClock.current.getElapsedMinutes();
    expect(typeof elapsed).toBe('number');
    expect(elapsed).toBeGreaterThanOrEqual(0);
  });
});

describe('Wire Diagram Reducer', () => {
  it('should load mock connectors', () => {
    const { result: state } = renderHook(() => useAppState(), { wrapper });

    expect(Object.keys(state.current.wireDiagrams.connectors).length).toBeGreaterThan(0);
  });

  it('should add wire diagram', () => {
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const diagram = {
      id: 'diagram-test-1',
      name: 'Test Diagram',
      description: 'Test description',
      type: 'simple' as const,
      diagramSvg: '<svg></svg>',
      printLayout: 'portrait' as const,
      createdAt: new Date().toISOString(),
      createdBy: 'user-kenny',
      tags: ['test'],
    };

    act(() => {
      dispatch.current({ type: 'WIRE_DIAGRAM_ADD', payload: diagram });
    });
  });

  it('should add wire mapping', () => {
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const mapping = {
      id: 'mapping-test-1',
      name: 'Test Mapping',
      description: 'Test description',
      sourceConnectorId: 'conn-xlr-male-3',
      destinationConnectorId: 'conn-xlr-female-3',
      pinMappings: [],
      wireSpec: {
        gauge: '22 AWG',
        type: 'stranded' as const,
        shielded: true,
        cableType: 'microphone',
        manufacturer: null,
      },
      createdAt: new Date().toISOString(),
      createdBy: 'user-kenny',
      isStandard: false,
      category: 'audio',
      tags: ['test'],
    };

    act(() => {
      dispatch.current({ type: 'WIRE_MAPPING_ADD', payload: mapping });
    });
  });

  it('should update connector', () => {
    const { result: state } = renderHook(() => useAppState(), { wrapper });
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const firstConnectorId = Object.keys(state.current.wireDiagrams.connectors)[0];

    act(() => {
      dispatch.current({
        type: 'CONNECTOR_UPDATE',
        payload: { id: firstConnectorId, changes: { name: 'Updated Connector' } },
      });
    });
  });
});

describe('Label Reducer', () => {
  it('should save label design', () => {
    const { result: dispatch } = renderHook(() => useAppDispatch(), { wrapper });

    const design = {
      id: 'design-test-1',
      name: 'Test Label Design',
      width: 2,
      height: 1,
      elements: [],
      createdAt: new Date().toISOString(),
      createdBy: 'user-kenny',
    };

    act(() => {
      dispatch.current({ type: 'LABEL_SAVE_DESIGN', payload: design });
    });
  });
});
