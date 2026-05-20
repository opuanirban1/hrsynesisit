import {Component, Input, OnInit} from '@angular/core';
import {AlertService} from "../../../../services/shared-services/alert.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {EmployeeService} from "../../../../services/module-based-services/employee.service";

@Component({
    selector: 'ngx-job-description',
    templateUrl: './job-description.component.html',
    styleUrls: ['./job-description.component.scss']
})
export class JobDescriptionComponent implements OnInit {
    @Input('employeeId') employeeId: number;
    noticeForm: FormGroup;

    constructor(
        private alertService: AlertService,
        private fb: FormBuilder,
        private employeeService: EmployeeService) {
    }

    ngOnInit(): void {
        this.noticeForm = this.fb.group({
            id: [null],
            description: ['', Validators.required],
            employeeId: [this.employeeId],
        });
        this.getDescriptionById();
    }

    private getDescriptionById() {
        this.employeeService.getJobDescription(this.employeeId).subscribe(
            res => {
                if (res.replyMessage) {
                    this.noticeForm.patchValue({
                        id: res.replyMessage.id,
                        description: res.replyMessage.description,
                    });
                }
            },
            error => {
                this.alertService.showErrorAlert('Error occurred while getting employee description');
            },
        );
    }

    onSubmit() {
        if (!this.noticeForm.value.description || this.noticeForm.value.description === ' ') {
            this.alertService.showErrorAlert('Description Required');
            return;
        } else {
            this.employeeService.saveJobDescription(this.noticeForm.value).subscribe(value => {
                this.alertService.showSuccessAlertMessage('Save Successfully');
            });
            this.alertService.showSuccessAlertMessage('Save Successfully');
        }
    }

    onRemove() {
        this.noticeForm.get('description').setValue(null);
        this.employeeService.saveJobDescription(this.noticeForm.value).subscribe(value => {
            this.alertService.showSuccessAlertMessage('Removed Successfully');
        });
        this.alertService.showSuccessAlertMessage('Removed Successfully');

    }
}
