import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {EmployeeService} from "../../services/module-based-services/employee.service";
import {EvaluationService} from "../../services/module-based-services/evaluation.service";
import {AlertService} from "../../services/shared-services/alert.service";
import {FileDownloadComponent} from "./file-download/file-download.component";

@Component({
    selector: 'ngx-evaluations',
    templateUrl: './evaluations.component.html',
    styleUrls: ['./evaluations.component.scss']
})
export class EvaluationsComponent implements OnInit {
    evaluationForm: FormGroup;
    employeeInfo: null;
    source = [];
    date = new Date();

    settings = {
        actions: {
            add: false,
            edit: false,
            delete: false,
        },
        columns: {
            evaluator: {
                title: 'Evaluator',
                type: 'string',
                filter: false,
                sort: false,
            },
            designation: {
                title: 'Designation',
                type: 'string',
                filter: false,
                sort: false,
            },
            department: {
                title: 'Department',
                type: 'string',
                filter: false,
                sort: false,
            },
            date: {
                title: 'Date of Upload',
                type: 'string',
                filter: false,
                sort: false,
            },
            attachment: {
                title: 'Attachments',
                type: 'custom',
                filter: false,
                sort: false,
                renderComponent: FileDownloadComponent,
            },
        },
        attr: {
            class: 'smart-table',
        },

    };

    constructor(private fb: FormBuilder,
                private employeeService: EmployeeService,
                private evaluationService: EvaluationService,
                private alertService: AlertService) {
    }

    ngOnInit(): void {
        this.evaluationForm = this.fb.group({
            empId: ['', Validators.required],
            name: ['', Validators.required],
            designation: ['', Validators.required],
            year: [this.date.getFullYear(), Validators.required],
        });
    }

    onIdInput(value) {
        if (value.length > 4) {
            this.employeeService.getEmployeeById(value).subscribe(item => {
                if (item.replyMessage) {
                    this.evaluationForm.patchValue({
                        name: item?.replyMessage?.fullName,
                        designation: item?.replyMessage?.designation?.longName,
                    });
                }
            });
        } else {
            this.evaluationForm.patchValue({
                name: null,
                designation: null,
            });
        }
    }

    search() {
        if (this.evaluationForm.value.name && this.evaluationForm.value.year) {
            this.evaluationService.search(this.evaluationForm.value.empId, this.evaluationForm.value.year).subscribe(
                res => {
                    console.log(res);
                    this.source = res.replyMessage;
                    if (this.source?.length === 0) {
                        this.alertService.showSuccessAlertMessage('No data found');
                    }
                },
                err => {
                    this.alertService.showErrorAlert('Error', err);
                },
            );
        } else {
            this.alertService.showErrorAlert('Invalid Input');
            return;
        }
    }
}
