import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HoleEditor } from './hole-editor';

describe('HoleEditor', () => {
  let component: HoleEditor;
  let fixture: ComponentFixture<HoleEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HoleEditor]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HoleEditor);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
