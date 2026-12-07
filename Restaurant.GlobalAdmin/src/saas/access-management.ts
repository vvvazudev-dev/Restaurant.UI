import { Component, DestroyRef, ElementRef, viewChild, computed, inject, output, signal } from '@angular/core';
import type { components } from '../../../shared/saas-api.generated';
import { failureMessage } from '../../../shared/saas/saas-ui';
import { read, saas, write } from './saas-api';

type Administrator = components['schemas']['Administrator'];

@Component({
  selector: 'restaurant-access-management',
  templateUrl: './access-management.html',
})
export class AccessManagement {
  readonly saved = output<void>();
  protected readonly permissionDialog = viewChild<ElementRef<HTMLDialogElement>>('permissionDialog');
  private permissionTrigger?: HTMLButtonElement;

  protected openPermissions(trigger: HTMLButtonElement): void {
    this.permissionTrigger = trigger;
    this.permissionDialog()?.nativeElement.showModal();
  }

  protected closePermissions(): void {
    this.permissionDialog()?.nativeElement.close();
    this.restorePermissionFocus();
  }

  protected restorePermissionFocus(): void {
    this.permissionTrigger?.focus();
  }

  protected reset(): void {
    this.change([...this.current()]);
  }
  protected readonly search = signal('');
  protected readonly page = signal(1);
  protected readonly total = signal(0);
  protected readonly administrators = signal<Administrator[]>([]);
  protected readonly administrator = signal<Administrator | undefined>(undefined);
  protected readonly catalogue = signal<{ name: string; group: string }[]>([]);
  protected readonly filter = signal('');
  protected readonly selected = signal<string[]>([]);
  protected readonly current = signal<string[]>([]);
  protected readonly version = signal('');
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly confirming = signal(false);
  protected readonly suggestions = signal<Administrator[]>([]);
  protected readonly suggesting = signal(false);
  protected readonly suggestionError = signal('');
  private suggestionTimer?: ReturnType<typeof setTimeout>;
  private suggestionRequest?: AbortController;
  private directoryRequest?: AbortController;
  private selectionRequest?: AbortController;
  protected readonly groups = computed(() => {
    const needle = this.filter().trim().toLowerCase();
    const visible = this.catalogue().filter((item) => `${item.name} ${item.group}`.toLowerCase().includes(needle));
    return [...new Set(visible.map((item) => item.group))].map((name) => ({ name, items: visible.filter((item) => item.group === name) }));
  });
  protected readonly grants = computed(() => this.selected().filter((name) => !this.current().includes(name)));
  protected readonly revokes = computed(() => this.current().filter((name) => !this.selected().includes(name)));
  protected readonly retained = computed(() => this.selected().filter((name) => this.current().includes(name)));
  protected readonly changed = computed(() => this.grants().length + this.revokes().length > 0);

  constructor() {
    inject(DestroyRef).onDestroy(() => { this.directoryRequest?.abort(); this.selectionRequest?.abort(); this.dismissSuggestions(); });
    void this.directory();
  }

  protected searchChanged(value: string): void {
    this.search.set(value);
    this.dismissSuggestions();
    if (!value.trim()) return;
    this.suggestionTimer = setTimeout(() => { void this.suggest(); }, 250);
  }

  protected dismissSuggestions(): void {
    clearTimeout(this.suggestionTimer);
    this.suggestionRequest?.abort();
    this.suggestions.set([]);
    this.suggesting.set(false);
    this.suggestionError.set('');
  }

  private async suggest(): Promise<void> {
    const controller = new AbortController();
    this.suggestionRequest = controller;
    this.suggesting.set(true);
    try {
      const result = await read(saas.GET('/api/v1/saas/admin/administrators', {
        signal: controller.signal, params: { query: { search: this.search().trim(), page: 1, pageSize: 5 } },
      }));
      if (!controller.signal.aborted) this.suggestions.set(result.items);
    } catch (error) {
      if (!controller.signal.aborted) this.suggestionError.set(failureMessage(error));
    } finally {
      if (!controller.signal.aborted) this.suggesting.set(false);
    }
  }

  protected async directory(page = 1): Promise<void> {
    this.dismissSuggestions();
    this.directoryRequest?.abort();
    const controller = new AbortController();
    this.directoryRequest = controller;
    this.loading.set(true);
    this.error.set('');
    try {
      const result = await read(saas.GET('/api/v1/saas/admin/administrators', {
        signal: controller.signal, params: { query: { search: this.search().trim(), page, pageSize: 20 } },
      }));
      if (controller.signal.aborted) return;
      this.administrators.set(result.items);
      this.page.set(result.page);
      this.total.set(result.total);
    } catch (error) {
      if (!controller.signal.aborted) this.error.set(failureMessage(error));
    } finally {
      if (!controller.signal.aborted) this.loading.set(false);
    }
  }

  protected async choose(administrator: Administrator): Promise<void> {
    this.dismissSuggestions();
    this.selectionRequest?.abort();
    const controller = new AbortController();
    this.selectionRequest = controller;
    this.permissionDialog()?.nativeElement.close();
    this.filter.set('');
    this.administrator.set(administrator);
    this.version.set('');
    this.selected.set([]);
    this.current.set([]);
    this.confirming.set(false);
    this.success.set('');
    this.error.set('');
    try {
      const [catalogue, snapshot] = await Promise.all([
        read(saas.GET('/api/v1/saas/admin/permissions/catalogue', { signal: controller.signal })),
        read(saas.GET('/api/v1/saas/admin/administrators/{userId}/permissions', {
          signal: controller.signal, params: { path: { userId: administrator.id } },
        })),
      ]);
      if (controller.signal.aborted) return;
      this.catalogue.set(catalogue.items);
      this.current.set(snapshot.permissions);
      this.selected.set([...snapshot.permissions]);
      this.version.set(snapshot.version);
    } catch (error) {
      if (!controller.signal.aborted) this.error.set(failureMessage(error));
    }
  }

  protected readonly permissionName = (item: { name: string }): string => item.name;

  protected toggle(name: string, checked: boolean): void {
    this.change(checked ? [...this.selected(), name] : this.selected().filter((item) => item !== name));
  }

  protected change(permissions: string[]): void {
    this.selected.set(permissions);
    this.confirming.set(false);
    this.success.set('');
  }

  protected async save(): Promise<void> {
    const administrator = this.administrator();
    if (!administrator || !this.confirming() || !this.changed() || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    try {
      let snapshot: components['schemas']['AdministratorPermissions'] | undefined;
      await write(async (header) => {
        const result = await saas.PUT('/api/v1/saas/admin/administrators/{userId}/permissions', {
          params: { header, path: { userId: administrator.id } },
          body: { permissions: this.selected(), version: this.version() },
        });
        snapshot = result.data;
        return result;
      });
      if (!snapshot) throw new Error('Missing permission snapshot');
      this.current.set(snapshot.permissions);
      this.selected.set([...snapshot.permissions]);
      this.version.set(snapshot.version);
      this.confirming.set(false);
      this.success.set('Administrator permissions saved.');
      this.saved.emit();
    } catch (error) {
      this.error.set(`${failureMessage(error)} Reload current permissions before retrying if they changed elsewhere.`);
      this.confirming.set(false);
    } finally {
      this.saving.set(false);
    }
  }
}
