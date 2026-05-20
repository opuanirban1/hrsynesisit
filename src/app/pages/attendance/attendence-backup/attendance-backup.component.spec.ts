import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AttendanceBackupComponent} from './attendance-backup.component';

describe('AttendenceBackupComponent', () => {
    let component: AttendanceBackupComponent;
    let fixture: ComponentFixture<AttendanceBackupComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [AttendanceBackupComponent]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AttendanceBackupComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
