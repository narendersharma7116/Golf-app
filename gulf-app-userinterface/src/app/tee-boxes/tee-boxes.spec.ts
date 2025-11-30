import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeeBoxes } from './tee-boxes';

describe('TeeBoxes', () => {
  let component: TeeBoxes;
  let fixture: ComponentFixture<TeeBoxes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeeBoxes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeeBoxes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
