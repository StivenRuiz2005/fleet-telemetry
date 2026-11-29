import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';

@Component({
  selector: 'app-last-update',
  templateUrl: './last-update.html',
  styleUrl: './last-update.css',
})
export class LastUpdate {
  readonly lastUpdate = input<Date | null>(null);
  readonly error = input(false);

  private readonly now = signal(Date.now());

  protected readonly secondsAgo = computed(() => {
    const last = this.lastUpdate();
    if (!last) return null;
    return Math.max(0, Math.floor((this.now() - last.getTime()) / 1000));
  });

  constructor() {
    const id = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
