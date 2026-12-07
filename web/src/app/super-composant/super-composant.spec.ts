import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuperComposant } from './super-composant';

describe('SuperComposant', () => {
  let component: SuperComposant;
  let fixture: ComponentFixture<SuperComposant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuperComposant],
    }).compileComponents();

    fixture = TestBed.createComponent(SuperComposant);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
