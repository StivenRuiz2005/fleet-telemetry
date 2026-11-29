import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LastUpdate } from './last-update';

describe('LastUpdate', () => {
  let component: LastUpdate;
  let fixture: ComponentFixture<LastUpdate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LastUpdate],
    }).compileComponents();

    fixture = TestBed.createComponent(LastUpdate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
