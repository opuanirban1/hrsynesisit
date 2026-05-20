import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import {AlertService} from '../services/shared-services/alert.service';
import {AuthenticationService} from "./authentication.service";

@Injectable({
  providedIn: 'root',
})
export class AuthguardGuard implements CanActivate {

  constructor(private authentication: AuthenticationService,
              private router: Router,
              private alertService: AlertService) {

  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): boolean {
    if (this.isLoggedIn()) {
      const permissions = this.authentication.getPermissions();
      for (const permission of permissions) {
        if (permission.trim() === route.data.permission.trim()) {
          return true;
        }
      }
      this.alertService.showSuccessAlertMessage('Not Authorized');
      this.router.navigate(['/pages/attendance']);
      return false;
    }
    this.router.navigate(['login']);
    return false;
  }

  isLoggedIn(): boolean {
    return !!this.authentication.getUser();

  }

}
