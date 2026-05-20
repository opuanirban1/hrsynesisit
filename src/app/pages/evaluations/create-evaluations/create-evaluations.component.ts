import {Component, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {EvaluationService} from '../../../services/module-based-services/evaluation.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {Evaluation} from '../../../dto/Evaluation';

@Component({
  selector: 'ngx-create-evaluations',
  templateUrl: './create-evaluations.component.html',
  styleUrls: ['./create-evaluations.component.scss'],
})
export class CreateEvaluationsComponent implements OnInit {
  evaluationForm: FormGroup;
  employeeInfo: null;
  finalList = [];
  fileTrack = [];
  evalutaionID = null;
  date = new Date();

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
      attachments: this.fb.array([]),
    });
  }

  get skills(): FormArray {
    return this.evaluationForm.get('attachments') as FormArray;
  }

  newSkill(): FormGroup {
    return this.fb.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      designation: ['', Validators.required],
      department: ['', Validators.required],
      file: ['', Validators.required],
      submitted: [null],
    });
  }

  addSkills() {
    this.skills.push(this.newSkill());
  }

  removeSkill(i: number) {
    this.skills.removeAt(i);
    this.fileTrack = this.fileTrack.filter((attachment) => attachment.index !== i);
  }

  handleFileInput(files: any, index) {
    this.fileTrack.splice(index, 0, files.item(0));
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

  onIdInputForEvaluation(value, id) {
    if (value.length > 4) {
      this.employeeService.getEmployeeById(value).subscribe(item => {
        if (item.replyMessage) {
          this.evaluationForm.get(['attachments', id])?.patchValue({
            name: item?.replyMessage?.fullName,
            designation: item?.replyMessage?.designation?.longName,
            department: item?.replyMessage?.department?.longName,
          });
        }
      });
    } else {
      this.evaluationForm.get(['attachments', id])?.patchValue({
        name: null,
        designation: null,
        department: null,
      });
    }
  }

  submitSkill(i: number) {

    if (this.evalutaionID) {
      this.saveFile(this.fileTrack[i], this.evaluationForm.get(['attachments', i])?.value?.id, this.evaluationForm.get('name').value, i);

    } else {
      const item = new Evaluation(this.evaluationForm.value.empId,
        this.evaluationForm.value.year, this.evaluationForm.get(['attachments', i]).value.id, this.evalutaionID);

      this.evaluationService.saveEvaluation(item).subscribe(response => {
        if (response.replyMessage) {
          this.evalutaionID = response.replyMessage;
          this.saveFile(this.fileTrack[i], this.evaluationForm.get(['attachments', i])?.value?.id,
            this.evaluationForm.get('name').value, i);
        }

      }, err => {
        this.alertService.showErrorAlert('Error occurred while saving evaluation');
      });
    }

  }


  private saveFile(fileTrackElement: any, evaluatorId, folderName, index) {
    this.evaluationService.saveFile(fileTrackElement, evaluatorId, this.evalutaionID,
      folderName, 'evaluation').subscribe(success => {
      this.alertService.showSuccessAlertMessage('Evaluation file saved successfully');

      this.evaluationForm.get(['attachments', index])?.patchValue({
        submitted: true,
      });

    }, error => {
      this.alertService.showErrorAlert('Error occurred while saving evaluation file');
    });
  }
}
