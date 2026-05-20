import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {FileService} from "../../../services/shared-services/file.service";
import {AlertService} from "../../../services/shared-services/alert.service";
import {PolicyService} from "../../../services/module-based-services/policy.service";
import {Router} from "@angular/router";
import {LocalDataSource} from "ng2-smart-table";
import {LinkComponent} from "../../employees/link/link.component";
import {CustomEditorComponent} from "../../employees/custom-editor/custom-editor.component";
import {EmployeeStatusComponent} from "../../employees/employee-status/employee-status.component";
import {ActionsComponent} from "../../employees/actions/actions.component";

@Component({
  selector: 'ngx-update-policy',
  templateUrl: './update-policy.component.html',
  styleUrls: ['./update-policy.component.scss']
})
export class UpdatePolicyComponent implements OnInit {

  categories = ['Attendance', 'Departments', 'Evaluation', 'Holiday', 'Leave', 'Payroll', 'Projects'];
  policyForm: FormGroup;
  disableSubmit: boolean = true;
  policyList = [];
  selectedIndex = null;

  constructor(private fileService: FileService,
              private alertService: AlertService,
              private service: PolicyService,
              private router: Router,
              private fb: FormBuilder) {
  }

  ngOnInit(): void {
    this.policyForm = this.fb.group({
      id: [null],
      category: [null, Validators.required],
      message: [null, Validators.required],
      index: [null, Validators.required],
      policyType: [null, Validators.required],
    });
    this.getPolicyList();
  }

  private getPolicyList() {
    this.service.getPolicyList().subscribe(value => {
      this.policyList = value;
      this.formatList();
    }, error => {
      this.alertService.showErrorAlert('Error occurred while getting policyList');
    });
  }

  private formatList() {
    for (let i = 0; i < this.policyList.length; i++) {
      const item = this.policyList[i];
      item.index = i;
      this.deleteList(i);
      this.policyList.splice(i, 0, item);
    }
  }

  private deleteList(i: number) {
    this.policyList.splice(i, 1);
  }

  add() {
    if (this.policyForm.invalid) {
      this.alertService.showErrorAlert('Empty field!!');
    } else {
      this.policyList.push(this.policyForm.value);
    }

  }

  save() {
    if (this.policyForm.value.message && this.policyForm.value.message !== ' ') {
      this.deleteList(this.policyForm.value.index);
      this.policyList.splice(this.policyForm.value.index, 0, this.policyForm.value);
      // this.policyForm.reset();
    } else {
      this.alertService.showErrorAlert('Empty field!!');
    }
  }

  cancel() {
    this.policyForm.reset();
  }

  edit(i: number) {
    this.policyForm.patchValue({
      id: this.policyList[i].id,
      category: this.policyList[i].category,
      message: this.policyList[i].message,
      index: i,
      policyType: this.policyList[i].policyType,
    });

  }

  delete(i: number) {
    this.service.deleteById(this.policyList[i].id).subscribe(value => {
      this.alertService.showSuccessAlertMessage('Policy Deleted SuccessFully');
      this.policyList = value;
      this.formatList();
    }, error => {
      this.alertService.showErrorAlert('Error occurred while deleting');
    });

  }

  onSubmit() {
    this.service.updatePolicy(this.policyList).subscribe(value => {
      this.alertService.showSuccessAlertMessage('Policy Updated Successfully');

    }, error => {
      this.alertService.showErrorAlert('Unable to update policy');
    });
  }


  redirectToList() {
    this.router.navigate(['/pages/policy']);
  }

  find() {
    this.service.find(this.policyForm.value.category).subscribe(value => {
        if (value) {
          this.policyList = value;
          this.formatList();
        } else if (!value || value?.length === 0) {
          this.alertService.showSuccessAlertMessage('No Policy Found Under This Category');
          this.policyList = [];
        }
      },
      error => {
        this.alertService.showErrorAlert('Unable to find Policy');
      },
    );
  }

  reset() {
    this.policyList = [];
    this.policyForm.reset();
    this.getPolicyList();
  }
}
