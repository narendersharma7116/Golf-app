import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminScoreSetup } from './admin-score-setup';

describe('AdminScoreSetup', () => {
  let component: AdminScoreSetup;
  let fixture: ComponentFixture<AdminScoreSetup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminScoreSetup]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminScoreSetup);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
