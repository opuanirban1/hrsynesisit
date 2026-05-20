import {Component, OnInit} from '@angular/core';
import {UserService} from '../../../services/module-based-services/user.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {FormGroup} from '@angular/forms';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {UserRoleInfo} from '../employee.model';
import {Router} from '@angular/router';

@Component({
  selector: 'ngx-save-user-role',
  templateUrl: './save-user-role.component.html',
  styleUrls: ['./save-user-role.component.scss'],
})
export class SaveUserRoleComponent implements OnInit {
  saveUserRoleForm: FormGroup;
  user: any;
  userRole: string = '';
  employeeId: number;
  roleName: string;
  userRolePermissionInfo: any;
  levelOfPermission: string;
  userInfo: any = {};
  userRoleInfo: UserRoleInfo = new UserRoleInfo();

  constructor(private userService: UserService,
              private alertService: AlertService,
              private authService: AuthenticationService,
              private router: Router,
              private employeeService: EmployeeService) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.employeeId = +localStorage.getItem('saveUserRole');
    this.getEmployeeById(this.employeeId);
    this.userRole = this.authService.getRole();
  }

  onSubmit() {
    this.saveUserRoleInfo();
  }

  saveUserRoleInfo() {
    this.userRoleInfo.roleName = this.roleName;
    this.userRoleInfo.employeeId = this.employeeId;
    this.userRoleInfo.levelOfPermission = this.levelOfPermission;
    this.userService.saveUserRoleInfo(this.userRoleInfo).subscribe(data => {
        this.alertService.showSuccessAlertMessage(data.body.replyMessage);
        this.resat();
        this.router.navigate(['/pages/employees']);
      },
      (error) => {
        this.alertService.showErrorAlert(error.replyMessage);
      });
  }

  resat() {
    this.levelOfPermission = null;
    this.roleName = null;
  }

  getEmployeeById(employeeId: number) {
    this.employeeService.getEmployeeByIdForRole(employeeId).subscribe(
      (x) => {
        this.userInfo = x?.replyMessage;
        this.userRolePermissionInfo = x?.extraInfo;
      },
      (error) => {
      });
  }
}
