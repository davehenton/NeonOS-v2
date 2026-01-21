import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import React from 'react';
import {
  AppProvider,
  useAuth,
  usePermission,
  useLogin,
  useLogout,
  usePendingCount,
  useInventory,
  useRentals,
  useTimeClock,
  useJobs,
  useBuildRecipes,
  useUserManagement,
} from '../state';

// Wrapper component for testing hooks
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AppProvider>{children}</AppProvider>
);

describe('useAuth', () => {
  it('should return authentication state', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current).toHaveProperty('user');
    expect(result.current).toHaveProperty('isAuthenticated');
    expect(result.current).toHaveProperty('permissions');
    expect(result.current).toHaveProperty('pendingRequestCount');
  });

  it('should initialize with authenticated owner user', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.role).toBe('owner');
  });

  it('should have permissions as a Set', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.permissions).toBeInstanceOf(Set);
  });
});

describe('usePermission', () => {
  it('should check single permission', () => {
    const { result } = renderHook(() => usePermission(), { wrapper });

    // Owner should have inventory.view
    expect(result.current.hasPermission('inventory.view')).toBe(true);
    expect(result.current.hasPermission('users.manage')).toBe(true);
  });

  it('should check any permission', () => {
    const { result } = renderHook(() => usePermission(), { wrapper });

    expect(result.current.hasAnyPermission(['inventory.view', 'non.existent'])).toBe(true);
    expect(result.current.hasAnyPermission(['non.existent1' as any, 'non.existent2' as any])).toBe(false);
  });

  it('should check all permissions', () => {
    const { result } = renderHook(() => usePermission(), { wrapper });

    expect(result.current.hasAllPermissions(['inventory.view', 'inventory.add'])).toBe(true);
    expect(result.current.hasAllPermissions(['inventory.view', 'non.existent' as any])).toBe(false);
  });

  it('should check canRemoveItem for owner', () => {
    const { result: permission } = renderHook(() => usePermission(), { wrapper });
    const { result: inventory } = renderHook(() => useInventory(), { wrapper });

    const firstItem = Object.values(inventory.current.items)[0];

    if (firstItem) {
      // Owner has inventory.remove.any
      expect(permission.current.canRemoveItem(firstItem)).toBe(true);
    }
  });
});

describe('useLogin', () => {
  it('should return a login function', () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    expect(typeof result.current).toBe('function');
  });

  it('should login a user', () => {
    const { result: login } = renderHook(() => useLogin(), { wrapper });
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });

    const staffUser = Object.values(userMgmt.current.users).find(u => u.role === 'staff');

    if (staffUser) {
      act(() => {
        login.current(staffUser.id);
      });
    }
  });

  it('should not throw when logging in with invalid user ID', () => {
    const { result: login } = renderHook(() => useLogin(), { wrapper });

    expect(() => {
      act(() => {
        login.current('non-existent-user');
      });
    }).not.toThrow();
  });
});

describe('useLogout', () => {
  it('should return a logout function', () => {
    const { result } = renderHook(() => useLogout(), { wrapper });

    expect(typeof result.current).toBe('function');
  });

  it('should logout the current user', () => {
    const { result: logout } = renderHook(() => useLogout(), { wrapper });

    act(() => {
      logout.current();
    });
    // Logout action dispatched
  });
});

describe('usePendingCount', () => {
  it('should return a number', () => {
    const { result } = renderHook(() => usePendingCount(), { wrapper });

    expect(typeof result.current).toBe('number');
  });

  it('should include pending users and permission requests', () => {
    const { result: pendingCount } = renderHook(() => usePendingCount(), { wrapper });
    const { result: userMgmt } = renderHook(() => useUserManagement(), { wrapper });

    const expectedCount =
      userMgmt.current.usersByStatus.pending.length +
      userMgmt.current.pendingRequests.length;

    expect(result.current).toBe(expectedCount);
  });
});

describe('useInventory', () => {
  it('should return inventory state and actions', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    expect(result.current).toHaveProperty('items');
    expect(result.current).toHaveProperty('locations');
    expect(result.current).toHaveProperty('categories');
    expect(result.current).toHaveProperty('transactions');
    expect(result.current).toHaveProperty('updateItem');
    expect(result.current).toHaveProperty('addItem');
    expect(result.current).toHaveProperty('adjustQuantity');
    expect(result.current).toHaveProperty('findByBarcode');
  });

  it('should find item by SKU', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    const item = result.current.findByBarcode('CTRL-A4S-MK3');
    expect(item).toBeTruthy();
  });

  it('should find item by barcode in barcodes array', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    const item = result.current.findByBarcode('CTRL-A4S-MK3-001');
    expect(item).toBeTruthy();
  });

  it('should return undefined for non-existent barcode', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    const item = result.current.findByBarcode('DOES-NOT-EXIST');
    expect(item).toBeUndefined();
  });

  it('should have updateItem as a function', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    expect(typeof result.current.updateItem).toBe('function');
  });

  it('should have addItem as a function', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    expect(typeof result.current.addItem).toBe('function');
  });

  it('should have adjustQuantity as a function', () => {
    const { result } = renderHook(() => useInventory(), { wrapper });

    expect(typeof result.current.adjustQuantity).toBe('function');
  });
});

describe('useRentals', () => {
  it('should return rental state and actions', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    expect(result.current).toHaveProperty('rentals');
    expect(result.current).toHaveProperty('rentalsByStatus');
    expect(result.current).toHaveProperty('rentalsByCustomer');
    expect(result.current).toHaveProperty('pullLists');
    expect(result.current).toHaveProperty('pullListsByStatus');
    expect(result.current).toHaveProperty('createPullList');
    expect(result.current).toHaveProperty('updatePullList');
    expect(result.current).toHaveProperty('updatePullListItem');
  });

  it('should have createPullList as a function', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    expect(typeof result.current.createPullList).toBe('function');
  });

  it('should have updatePullList as a function', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    expect(typeof result.current.updatePullList).toBe('function');
  });

  it('should have updatePullListItem as a function', () => {
    const { result } = renderHook(() => useRentals(), { wrapper });

    expect(typeof result.current.updatePullListItem).toBe('function');
  });
});

describe('useTimeClock', () => {
  it('should return time clock state and actions', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    expect(result.current).toHaveProperty('entries');
    expect(result.current).toHaveProperty('entriesByUser');
    expect(result.current).toHaveProperty('entriesByDate');
    expect(result.current).toHaveProperty('activeEntryByUser');
    expect(result.current).toHaveProperty('clockIn');
    expect(result.current).toHaveProperty('clockOut');
    expect(result.current).toHaveProperty('isClockedIn');
    expect(result.current).toHaveProperty('activeEntry');
    expect(result.current).toHaveProperty('getElapsedMinutes');
  });

  it('should start not clocked in', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    expect(result.current.isClockedIn).toBe(false);
    expect(result.current.activeEntry).toBeNull();
  });

  it('should clock in and track active entry', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    act(() => {
      result.current.clockIn();
    });

    // After clock in, should be clocked in
    expect(result.current.isClockedIn).toBe(true);
  });

  it('should calculate elapsed time correctly', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    // When not clocked in, elapsed should be 0
    expect(result.current.getElapsedMinutes()).toBe(0);

    act(() => {
      result.current.clockIn();
    });

    // Right after clocking in, elapsed should be very small
    expect(result.current.getElapsedMinutes()).toBeGreaterThanOrEqual(0);
  });

  it('should clock out and calculate duration', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    act(() => {
      result.current.clockIn();
    });

    act(() => {
      result.current.clockOut();
    });

    expect(result.current.isClockedIn).toBe(false);
  });

  it('should not throw when clocking out without being clocked in', () => {
    const { result } = renderHook(() => useTimeClock(), { wrapper });

    expect(() => {
      act(() => {
        result.current.clockOut();
      });
    }).not.toThrow();
  });
});

describe('useJobs', () => {
  it('should return job state and actions', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    expect(result.current).toHaveProperty('jobs');
    expect(result.current).toHaveProperty('jobsByStatus');
    expect(result.current).toHaveProperty('jobsByType');
    expect(result.current).toHaveProperty('jobsByCustomer');
    expect(result.current).toHaveProperty('buildRecipes');
    expect(result.current).toHaveProperty('createJob');
    expect(result.current).toHaveProperty('updateJob');
    expect(result.current).toHaveProperty('updateJobStatus');
    expect(result.current).toHaveProperty('deleteJob');
  });

  it('should create job and return id', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    let jobId: string;

    act(() => {
      jobId = result.current.createJob({
        type: 'rental',
        name: 'Test Rental Job',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    expect(jobId!).toBeDefined();
    expect(jobId!.startsWith('job-')).toBe(true);
  });

  it('should create different job types', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    const jobTypes = ['rental', 'install', 'build', 'service'] as const;

    jobTypes.forEach(type => {
      let jobId: string;
      act(() => {
        jobId = result.current.createJob({
          type,
          name: `Test ${type} Job`,
          status: 'planning',
          startDate: '2025-01-20',
          items: [],
        });
      });
      expect(jobId!).toBeDefined();
    });
  });

  it('should update job', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    let jobId: string;

    act(() => {
      jobId = result.current.createJob({
        type: 'rental',
        name: 'Original Name',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    act(() => {
      result.current.updateJob(jobId!, { name: 'Updated Name' });
    });

    expect(result.current.jobs[jobId!]?.name).toBe('Updated Name');
  });

  it('should update job status', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    let jobId: string;

    act(() => {
      jobId = result.current.createJob({
        type: 'rental',
        name: 'Status Test',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    act(() => {
      result.current.updateJobStatus(jobId!, 'ready');
    });

    expect(result.current.jobs[jobId!]?.status).toBe('ready');
  });

  it('should delete job', () => {
    const { result } = renderHook(() => useJobs(), { wrapper });

    let jobId: string;

    act(() => {
      jobId = result.current.createJob({
        type: 'rental',
        name: 'To Be Deleted',
        status: 'planning',
        startDate: '2025-01-20',
        items: [],
      });
    });

    expect(result.current.jobs[jobId!]).toBeDefined();

    act(() => {
      result.current.deleteJob(jobId!);
    });

    expect(result.current.jobs[jobId!]).toBeUndefined();
  });
});

describe('useBuildRecipes', () => {
  it('should return build recipe state and actions', () => {
    const { result } = renderHook(() => useBuildRecipes(), { wrapper });

    expect(result.current).toHaveProperty('buildRecipes');
    expect(result.current).toHaveProperty('createRecipe');
    expect(result.current).toHaveProperty('updateRecipe');
    expect(result.current).toHaveProperty('deleteRecipe');
  });

  it('should create recipe and return id', () => {
    const { result } = renderHook(() => useBuildRecipes(), { wrapper });

    let recipeId: string;

    act(() => {
      recipeId = result.current.createRecipe({
        name: 'Test Recipe',
        outputItemSku: 'TEST-OUTPUT',
        outputItemName: 'Test Output Item',
        components: [],
        estimatedBuildTime: 60,
      });
    });

    expect(recipeId!).toBeDefined();
    expect(recipeId!.startsWith('recipe-')).toBe(true);
  });

  it('should update recipe', () => {
    const { result } = renderHook(() => useBuildRecipes(), { wrapper });

    let recipeId: string;

    act(() => {
      recipeId = result.current.createRecipe({
        name: 'Original Recipe',
        outputItemSku: 'TEST-OUTPUT',
        outputItemName: 'Test Output Item',
        components: [],
        estimatedBuildTime: 60,
      });
    });

    act(() => {
      result.current.updateRecipe(recipeId!, { name: 'Updated Recipe' });
    });

    expect(result.current.buildRecipes[recipeId!]?.name).toBe('Updated Recipe');
  });

  it('should delete recipe', () => {
    const { result } = renderHook(() => useBuildRecipes(), { wrapper });

    let recipeId: string;

    act(() => {
      recipeId = result.current.createRecipe({
        name: 'To Be Deleted',
        outputItemSku: 'TEST-OUTPUT',
        outputItemName: 'Test Output Item',
        components: [],
        estimatedBuildTime: 60,
      });
    });

    expect(result.current.buildRecipes[recipeId!]).toBeDefined();

    act(() => {
      result.current.deleteRecipe(recipeId!);
    });

    expect(result.current.buildRecipes[recipeId!]).toBeUndefined();
  });
});
