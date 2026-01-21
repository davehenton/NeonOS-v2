import { describe, it, expect } from 'vitest';
import { ROLE_PERMISSIONS, WIRE_COLORS, ALL_PERMISSIONS, NAV_ITEMS } from '../constants';
import type { Role, Permission } from '../types';

describe('ROLE_PERMISSIONS', () => {
  it('should define permissions for all roles', () => {
    const roles: Role[] = ['owner', 'manager', 'staff'];

    roles.forEach(role => {
      expect(ROLE_PERMISSIONS[role]).toBeDefined();
      expect(Array.isArray(ROLE_PERMISSIONS[role])).toBe(true);
    });
  });

  it('should give owner all permissions', () => {
    const ownerPerms = ROLE_PERMISSIONS.owner;

    expect(ownerPerms).toContain('inventory.view');
    expect(ownerPerms).toContain('inventory.add');
    expect(ownerPerms).toContain('inventory.edit');
    expect(ownerPerms).toContain('inventory.remove.any');
    expect(ownerPerms).toContain('inventory.audit');
    expect(ownerPerms).toContain('users.manage');
    expect(ownerPerms).toContain('settings.edit');
  });

  it('should give manager fewer permissions than owner', () => {
    const ownerPerms = ROLE_PERMISSIONS.owner;
    const managerPerms = ROLE_PERMISSIONS.manager;

    expect(managerPerms.length).toBeLessThanOrEqual(ownerPerms.length);
    expect(managerPerms).not.toContain('users.manage');
    expect(managerPerms).not.toContain('inventory.audit');
  });

  it('should give staff limited permissions', () => {
    const staffPerms = ROLE_PERMISSIONS.staff;

    expect(staffPerms).toContain('inventory.view');
    expect(staffPerms).toContain('rentals.view');
    expect(staffPerms).not.toContain('inventory.add');
    expect(staffPerms).not.toContain('inventory.edit');
    expect(staffPerms).not.toContain('users.manage');
  });

  it('should not give staff inventory.remove.any', () => {
    const staffPerms = ROLE_PERMISSIONS.staff;

    expect(staffPerms).not.toContain('inventory.remove.any');
    expect(staffPerms).toContain('inventory.remove.assigned');
  });

  it('should give manager wirediagram permissions without delete', () => {
    const managerPerms = ROLE_PERMISSIONS.manager;

    expect(managerPerms).toContain('wirediagrams.view');
    expect(managerPerms).toContain('wirediagrams.create');
    expect(managerPerms).toContain('wirediagrams.edit');
    expect(managerPerms).not.toContain('wirediagrams.delete');
  });

  it('should have no duplicate permissions per role', () => {
    const roles: Role[] = ['owner', 'manager', 'staff'];

    roles.forEach(role => {
      const perms = ROLE_PERMISSIONS[role];
      const uniquePerms = new Set(perms);
      expect(uniquePerms.size).toBe(perms.length);
    });
  });
});

describe('WIRE_COLORS', () => {
  it('should have an array of wire colors', () => {
    expect(Array.isArray(WIRE_COLORS)).toBe(true);
    expect(WIRE_COLORS.length).toBeGreaterThan(0);
  });

  it('should have name and hex for each color', () => {
    WIRE_COLORS.forEach(color => {
      expect(color).toHaveProperty('name');
      expect(color).toHaveProperty('hex');
      expect(typeof color.name).toBe('string');
      expect(typeof color.hex).toBe('string');
    });
  });

  it('should have valid hex color codes', () => {
    const hexRegex = /^#[0-9a-fA-F]{6}$/;

    WIRE_COLORS.forEach(color => {
      expect(color.hex).toMatch(hexRegex);
    });
  });

  it('should contain common wire colors', () => {
    const colorNames = WIRE_COLORS.map(c => c.name.toLowerCase());

    expect(colorNames).toContain('black');
    expect(colorNames).toContain('white');
    expect(colorNames).toContain('red');
    expect(colorNames).toContain('green');
    expect(colorNames).toContain('blue');
  });

  it('should contain shield and drain colors', () => {
    const colorNames = WIRE_COLORS.map(c => c.name.toLowerCase());

    expect(colorNames).toContain('shield');
    expect(colorNames).toContain('drain');
  });

  it('should have unique color names', () => {
    const colorNames = WIRE_COLORS.map(c => c.name);
    const uniqueNames = new Set(colorNames);
    expect(uniqueNames.size).toBe(colorNames.length);
  });
});

describe('ALL_PERMISSIONS', () => {
  it('should be an array of permission categories', () => {
    expect(Array.isArray(ALL_PERMISSIONS)).toBe(true);
    expect(ALL_PERMISSIONS.length).toBeGreaterThan(0);
  });

  it('should have category and perms for each entry', () => {
    ALL_PERMISSIONS.forEach(entry => {
      expect(entry).toHaveProperty('category');
      expect(entry).toHaveProperty('perms');
      expect(typeof entry.category).toBe('string');
      expect(Array.isArray(entry.perms)).toBe(true);
    });
  });

  it('should have inventory permissions category', () => {
    const inventoryCategory = ALL_PERMISSIONS.find(c => c.category === 'Inventory');

    expect(inventoryCategory).toBeDefined();
    expect(inventoryCategory!.perms).toContain('inventory.view');
    expect(inventoryCategory!.perms).toContain('inventory.add');
    expect(inventoryCategory!.perms).toContain('inventory.edit');
    expect(inventoryCategory!.perms).toContain('inventory.remove.any');
    expect(inventoryCategory!.perms).toContain('inventory.remove.assigned');
    expect(inventoryCategory!.perms).toContain('inventory.audit');
  });

  it('should have rentals permissions category', () => {
    const rentalsCategory = ALL_PERMISSIONS.find(c => c.category === 'Rentals');

    expect(rentalsCategory).toBeDefined();
    expect(rentalsCategory!.perms).toContain('rentals.view');
    expect(rentalsCategory!.perms).toContain('rentals.create');
    expect(rentalsCategory!.perms).toContain('rentals.edit');
    expect(rentalsCategory!.perms).toContain('rentals.cancel');
  });

  it('should have wire diagrams permissions category', () => {
    const wireCategory = ALL_PERMISSIONS.find(c => c.category === 'Wire Diagrams');

    expect(wireCategory).toBeDefined();
    expect(wireCategory!.perms).toContain('wirediagrams.view');
    expect(wireCategory!.perms).toContain('wirediagrams.create');
    expect(wireCategory!.perms).toContain('wirediagrams.edit');
    expect(wireCategory!.perms).toContain('wirediagrams.delete');
  });

  it('should have labels permissions category', () => {
    const labelsCategory = ALL_PERMISSIONS.find(c => c.category === 'Labels');

    expect(labelsCategory).toBeDefined();
    expect(labelsCategory!.perms).toContain('labels.create');
    expect(labelsCategory!.perms).toContain('labels.print');
  });

  it('should have admin permissions category', () => {
    const adminCategory = ALL_PERMISSIONS.find(c => c.category === 'Admin');

    expect(adminCategory).toBeDefined();
    expect(adminCategory!.perms).toContain('users.manage');
    expect(adminCategory!.perms).toContain('settings.edit');
  });

  it('should not have duplicate permissions across categories', () => {
    const allPerms: Permission[] = [];

    ALL_PERMISSIONS.forEach(category => {
      allPerms.push(...category.perms);
    });

    const uniquePerms = new Set(allPerms);
    expect(uniquePerms.size).toBe(allPerms.length);
  });
});

describe('NAV_ITEMS', () => {
  it('should be an array of navigation items', () => {
    expect(Array.isArray(NAV_ITEMS)).toBe(true);
    expect(NAV_ITEMS.length).toBeGreaterThan(0);
  });

  it('should have icon, label, and path for each item', () => {
    NAV_ITEMS.forEach(item => {
      expect(item).toHaveProperty('icon');
      expect(item).toHaveProperty('label');
      expect(item).toHaveProperty('path');
      expect(typeof item.icon).toBe('string');
      expect(typeof item.label).toBe('string');
      expect(typeof item.path).toBe('string');
    });
  });

  it('should have valid paths starting with /', () => {
    NAV_ITEMS.forEach(item => {
      expect(item.path.startsWith('/')).toBe(true);
    });
  });

  it('should have dashboard as first item', () => {
    expect(NAV_ITEMS[0].path).toBe('/');
    expect(NAV_ITEMS[0].label).toBe('Dashboard');
  });

  it('should include inventory navigation', () => {
    const inventoryNav = NAV_ITEMS.find(n => n.path === '/inventory');
    expect(inventoryNav).toBeDefined();
    expect(inventoryNav!.label).toBe('Inventory');
  });

  it('should include rentals navigation', () => {
    const rentalsNav = NAV_ITEMS.find(n => n.path === '/rentals');
    expect(rentalsNav).toBeDefined();
    expect(rentalsNav!.label).toBe('Rentals');
  });

  it('should include wire diagrams navigation', () => {
    const wireNav = NAV_ITEMS.find(n => n.path === '/wire-diagrams');
    expect(wireNav).toBeDefined();
    expect(wireNav!.label).toBe('Wire Diagrams');
  });

  it('should have unique paths', () => {
    const paths = NAV_ITEMS.map(n => n.path);
    const uniquePaths = new Set(paths);
    expect(uniquePaths.size).toBe(paths.length);
  });

  it('should have unique labels', () => {
    const labels = NAV_ITEMS.map(n => n.label);
    const uniqueLabels = new Set(labels);
    expect(uniqueLabels.size).toBe(labels.length);
  });
});
