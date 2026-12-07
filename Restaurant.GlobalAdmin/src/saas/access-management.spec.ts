import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessManagement } from './access-management';
import { foundation, saas } from './saas-api';
const admin = { id: 'admin-1', displayName: 'Alex Admin', email: 'alex@example.test' };
const response = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });
describe('Administrator access management', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(saas, 'GET').mockImplementation((async (path: string) => {
      if (path.endsWith('/catalogue')) return response({ items: [{ name: 'saas.tenants.read', group: 'Tenants' }, { name: 'saas.tenants.write', group: 'Tenants' }] });
      if (path.endsWith('/permissions')) return response({ userId: admin.id, permissions: ['saas.tenants.read'], version: 'v1' });
      return response({ items: [admin], page: 1, pageSize: 20, total: 1 });
    }) as typeof saas.GET);
  });
  it('preselects current access and requires explicit confirmation for replacement', async () => {
    const put = vi.spyOn(saas, 'PUT');
    const fixture = TestBed.createComponent(AccessManagement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const button = (text: string) => [...root.querySelectorAll('button')].find((item) => item.textContent?.includes(text))!;
    button('Alex Admin').click();
    await fixture.whenStable();
    const checkboxes = root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(checkboxes[0]!.checked).toBe(true);
    expect(checkboxes[1]!.checked).toBe(false);
    checkboxes[1]!.click();
    await fixture.whenStable();
    expect(root.querySelector('[aria-label="Permission change preview"]')?.textContent).toContain('Grant: saas.tenants.write');
    button('Review and save').click();
    await fixture.whenStable();
    expect(button('Confirm and save')).toBeDefined();
    expect(put).not.toHaveBeenCalled();
    button('Cancel').click();
    await fixture.whenStable();
    expect(root.textContent).not.toContain('Confirm replacing');
  });
  it('saves the versioned replacement and refreshes the visible selection', async () => {
    vi.spyOn(foundation, 'GET').mockResolvedValue(response({ requestToken: 'test-token' }) as never);
    const put = vi.spyOn(saas, 'PUT').mockResolvedValue(response({ userId: admin.id, permissions: [], version: 'v2' }) as never);
    const fixture = TestBed.createComponent(AccessManagement);
    const saved = vi.fn();
    fixture.componentInstance.saved.subscribe(saved);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const button = (text: string) => [...root.querySelectorAll('button')].find((item) => item.textContent?.includes(text))!;
    button('Alex Admin').click();
    await fixture.whenStable();
    button('Clear all').click();
    await fixture.whenStable();
    button('Review and save').click();
    await fixture.whenStable();
    button('Confirm and save').click();
    await fixture.whenStable();
    expect(put).toHaveBeenCalledWith('/api/v1/saas/admin/administrators/{userId}/permissions', {
      params: { header: { 'X-CSRF-TOKEN': 'test-token' }, path: { userId: admin.id } },
      body: { permissions: [], version: 'v1' },
    });
    expect(saved).toHaveBeenCalledOnce();
    expect(root.textContent).toContain('Administrator permissions saved.');
    expect(root.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked).toBe(false);
  });
  it('suggests matching administrators while typing and dismisses with Escape', async () => {
    const fixture = TestBed.createComponent(AccessManagement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const search = root.querySelector<HTMLInputElement>('#administrator-search')!;
    search.value = 'Alex';
    search.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 300));
    await fixture.whenStable();
    expect(saas.GET).toHaveBeenCalledWith('/api/v1/saas/admin/administrators', expect.objectContaining({
      params: { query: { search: 'Alex', page: 1, pageSize: 5 } },
    }));
    expect(root.querySelector('[aria-label="Administrator suggestions"] button')?.textContent).toContain('Alex Admin');
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(root.querySelector('[aria-label="Administrator suggestions"]')).toBeNull();
  });
  it('opens the grouped selector, preserves a draft on close and resets before review', async () => {
    const fixture = TestBed.createComponent(AccessManagement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const button = (text: string) => [...root.querySelectorAll('button')].find((item) => item.textContent?.includes(text))!;
    button('Manage Alex').click();
    await fixture.whenStable();
    const dialog = root.querySelector('dialog')!;
    const show = vi.fn(() => dialog.setAttribute('open', ''));
    dialog.showModal = show;
    dialog.close = vi.fn(() => { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')); });
    const trigger = button('Select permissions');
    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    expect(show).toHaveBeenCalledOnce();
    const filter = root.querySelector<HTMLInputElement>('#permission-filter')!;
    filter.value = 'write';
    filter.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(dialog.querySelectorAll('input[type="checkbox"]')).toHaveLength(1);
    dialog.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    await fixture.whenStable();
    button('Done').click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(trigger);
    expect(root.textContent).toContain('Grant: saas.tenants.write');
    trigger.click();
    await fixture.whenStable();
    filter.focus();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    filter.dispatchEvent(escape);
    await fixture.whenStable();
    expect(escape.defaultPrevented).toBe(true);
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(root.textContent).toContain('Grant: saas.tenants.write');
    button('Reset changes').click();
    await fixture.whenStable();
    expect(button('Review and save').disabled).toBe(true);
    expect(root.textContent).toContain('Grant: None');
  });
  it('reports directory failures accessibly and supports retry', async () => {
    vi.mocked(saas.GET).mockRejectedValueOnce(new Error('network failure'));
    const fixture = TestBed.createComponent(AccessManagement);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Alex Admin');
  });
});
