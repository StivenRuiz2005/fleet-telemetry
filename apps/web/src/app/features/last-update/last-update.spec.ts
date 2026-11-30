import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LastUpdate } from './last-update';

describe('LastUpdate', () => {
  const NOW = new Date('2026-01-01T10:00:00Z');
  let fixture: ComponentFixture<LastUpdate>;

  const text = (): string => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(async () => {
    vi.useFakeTimers({ now: NOW, toFake: ['setInterval', 'clearInterval', 'Date'] });
    await TestBed.configureTestingModule({ imports: [LastUpdate] }).compileComponents();
    fixture = TestBed.createComponent(LastUpdate);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a loading message before the first update', async () => {
    await fixture.whenStable();

    expect(text()).toContain('Cargando');
  });

  it('shows how many seconds ago the last update happened', async () => {
    fixture.componentRef.setInput('lastUpdate', NOW);
    await fixture.whenStable();
    expect(text()).toContain('hace 0 segundos');

    vi.advanceTimersByTime(3000);
    await fixture.whenStable();
    expect(text()).toContain('hace 3 segundos');
  });

  it('uses the singular form for one second', async () => {
    fixture.componentRef.setInput('lastUpdate', NOW);
    await fixture.whenStable();

    vi.advanceTimersByTime(1000);
    await fixture.whenStable();

    expect(text()).toContain('hace 1 segundo');
    expect(text()).not.toContain('hace 1 segundos');
  });

  it('warns when the connection with the server is lost', async () => {
    fixture.componentRef.setInput('lastUpdate', NOW);
    fixture.componentRef.setInput('error', true);
    await fixture.whenStable();

    expect(text()).toContain('Sin conexión con el servidor');
  });
});
