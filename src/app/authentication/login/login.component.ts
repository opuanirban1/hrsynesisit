import {Component, OnInit} from '@angular/core';
import {NbLoginComponent} from '@nebular/auth';
import Swal from 'sweetalert2';
/*const Swal = require('sweetalert2');*/

@Component({
  selector: 'ngx-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent extends NbLoginComponent {

  loadPage() {
    localStorage.clear();
    sessionStorage.clear();
    // let timerInterval;
    Swal.fire({
      title: 'Please wait...',
      // timer: 4000,
      timerProgressBar: true,
      allowEscapeKey : false,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    }).then((result) => {
      /* Read more about handling dismissals below */
    });


    setTimeout(() => {
      if (localStorage.getItem('auth_app_token') == null) {
        Swal.close();
      }
    }, 3000);

  }
}
