import {ChangeDetectorRef, Component, Inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {EmployeeService} from '../../services/module-based-services/employee.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {UserService} from '../../services/module-based-services/user.service';

@Component({
    selector: 'ngx-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

    disableSubmit: boolean = true;
    showErrorMessage: boolean = false;
    errorMessage: string = '';
    registerForm: FormGroup;
    showSuccessMessage: boolean = false;
    successMessage: any;

    constructor(private router: Router,
                private route: ActivatedRoute,
                private fb: FormBuilder,
                private userService: UserService,
                private alertService: AlertService,
                private employeeService: EmployeeService) {

    }

    ngOnInit(): void {
        this.registerForm = this.fb.group({
            id: [null, Validators.required],
            name: [null, Validators.required],
            username: [null, Validators.required],
            repass: [null, Validators.required],
            password: [null, Validators.required],
        });
    }

    getEmployeeName(value) {
        if (value === '' || value === null) {
            this.registerForm.get('name').setValue(null);
            this.showSuccessMessage = false;
            this.showErrorMessage = false;
        } else if (value.length > 4) {
            this.employeeService.getEmployeeByIdForUser(value).subscribe(item => {
                this.registerForm.get('name').setValue(item?.replyMessage);
                this.showErrorMessage = false;
            }, error => {
                if (error.status === 404) {
                    this.showSuccessMessage = false;
                    this.showErrorMessage = true;
                    this.errorMessage = 'No user found';
                }
                this.registerForm.get('name').setValue(null);
            });
        }
    }

    checkLength(value: any) {
        if (this.registerForm.value.password && this.registerForm.value.password !== '' && this.registerForm.value.password?.length < 4) {
            this.showErrorMessage = true;
            this.errorMessage = 'Password must be at least 4 length';
        } else {
            this.showErrorMessage = false;
        }
    }

    checkPassword(value) {
        if (this.registerForm.value.password != null && this.registerForm.value.repass != null) {
            if (this.registerForm.value.password !== this.registerForm.value.repass) {
                this.showSuccessMessage = false;
                this.showErrorMessage = true;
                this.errorMessage = 'Password does not match';
            } else if (this.registerForm.value.password === this.registerForm.value.repass) {
                this.showSuccessMessage = true;
                this.successMessage = 'Password matched!!';
                this.showErrorMessage = false;
                this.errorMessage = '';
            }
        }

    }

    onSubmit() {
        if (this.showErrorMessage) {
            return;
        } else if (this.registerForm.invalid) {
            this.showSuccessMessage = false;
            this.showErrorMessage = true;
            this.errorMessage = 'Required Information Missing';
            return;
        } else {
            this.showSuccessMessage = false;
            this.showErrorMessage = false;
            this.userService.saveUser(this.registerForm.value).subscribe(value => {
                this.showErrorMessage = false;
                this.alertService.showSuccessAlertMessage('Register Successfully');
                this.router.navigate(['/']);
            }, err => {

                this.errorMessage = err.error.replyMessage;
                this.showErrorMessage = true;
            });
        }
    }


}
