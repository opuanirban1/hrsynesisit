import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {UserService} from '../../services/module-based-services/user.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {AuthenticationService} from '../authentication.service';
import {EmployeeService} from '../../services/module-based-services/employee.service';

@Component({
  selector: 'ngx-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss'],
})
export class ForgetPasswordComponent implements OnInit {


  disableSubmit: boolean = true;
  showErrorMessage: boolean = false;
  errorMessage: string = '';
  resetForm: FormGroup;
  showSuccessMessage: boolean = false;
  successMessage: any;
  user: any = null;

  constructor(private router: Router,
              private route: ActivatedRoute,
              private fb: FormBuilder,
              private userService: UserService,
              private alertService: AlertService,
              private authService: AuthenticationService,
              private employeeService: EmployeeService) {
    this.user = authService.getUser();

  }

  ngOnInit(): void {
    this.resetForm = this.fb.group({
      id: [null, Validators.required],
      name: [null],
      password: [null, Validators.required],
      confirmPassword: [null, Validators.required],
    });
  }

  getEmployeeName(value) {
    if (value === '' || value === null) {
      this.resetForm.get('name').setValue(null);
      this.showSuccessMessage = false;
      this.showErrorMessage = false;
    } else if (value.length > 4) {
      this.employeeService.getEmployeeByIdForUser(value).subscribe(item => {
        this.resetForm.get('name').setValue(item?.replyMessage);
      }, error => {
        if (error.status === 404) {
          this.showSuccessMessage = false;
          this.showErrorMessage = true;
          this.errorMessage = 'No user found';
        }
        this.resetForm.get('name').setValue(null);
      });
    }
  }

  checkPassword(value) {
    if (this.resetForm.value.password != null && this.resetForm.value.password !== '' &&
      this.resetForm.value.confirmPassword != null && this.resetForm.value.confirmPassword !== '') {
      if (this.resetForm.value.password !== this.resetForm.value.confirmPassword) {
        this.showSuccessMessage = false;
        this.showErrorMessage = true;
        this.errorMessage = 'Password does not match';
      } else if (this.resetForm.value.password === this.resetForm.value.confirmPassword) {
        this.showSuccessMessage = true;
        this.successMessage = 'Password matched!!';
        this.showErrorMessage = false;
        this.errorMessage = '';
      }
    } else {
      this.showErrorMessage = false;
    }

  }

  onSubmit() {
    if (this.showErrorMessage) {
      return;
    } else if (this.resetForm.invalid) {
      this.showSuccessMessage = false;
      this.showErrorMessage = true;
      this.errorMessage = 'Required Information Missing';
      return;
    } else {
      this.showSuccessMessage = false;
      this.showErrorMessage = false;
      this.userService.resetPassword(this.resetForm.value).subscribe(value => {
        this.showErrorMessage = false;
        this.alertService.showSuccessAlertMessage('Password reset Successfully');
        this.router.navigate(['/pages/attendance']);
      }, err => {

        this.errorMessage = err.error.replyMessage;
        this.showErrorMessage = true;
      });
    }
  }
}



