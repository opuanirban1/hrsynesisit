import { Injectable } from '@angular/core';
import { ApiUrlService } from './api-url.service';
import { ApiService } from './api.service';
import Swal from 'sweetalert2';
import { Observable } from "rxjs";
import { FormGroup } from '@angular/forms';


@Injectable({
  providedIn: 'root'
})
export class CommonApiService {

  serviceUrl: String;

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  saveEntity(route : string, formGroup : FormGroup) : any{
    this.apiService.post(this.serviceUrl + "/" + route, formGroup.value).subscribe(
      (res) => {
        if(res.success) {
          formGroup.reset();
          Swal.fire('Successfully saved ' + route + ' data','', 'success')
        } else {
          Swal.fire('Failed to save ' + route + ' data','', 'error')
        }
        return res;
      },
      (error) => {
        Swal.fire('Something went wrong','', 'error')
        console.log(error);
      }
    );
  }

  // getAddress(employeeId: number): void {
  //   this.apiService.get(this.serviceUrl + "/address/" + employeeId).subscribe(
  //     (res) => {
  //       this.source = res.replyMessage;
  //       console.log(res);
  //       console.log(this.source);
  //     },
  //     (error) => {
  //       console.log(error);
  //     }
  //   );
  // }

  // onEditConfirm(event): void {
  //   console.log(event);
  //   this.apiService.put(this.serviceUrl + "/address", event.newData).subscribe(
  //     (res) => {
  //       if(res.success) {
  //         Swal.fire('Successfully updated Address data','', 'success')
  //       } else {
  //         Swal.fire('Failed to update Address data','', 'error')
  //       }
  //     },
  //     (error) => {
  //       Swal.fire('Something went wrong','', 'error')
  //       console.log(error);
  //     }
  //   );
  //   event.confirm.resolve();
  // }

  // onDeleteConfirm(event): void {
  //   Swal.fire({
  //     title: 'Are you sure?',
  //     icon: 'warning',
  //     showCancelButton: true,
  //     confirmButtonText: 'Confirm',
  //     confirmButtonColor: '#58FB89',
  //     cancelButtonText: 'Cancel',
  //     cancelButtonColor: '#FF5858'
  //   }).then((result) => {
  //     if (result.isConfirmed) {
  //       this.apiService.delete(this.serviceUrl + "/address/" + event.data.id).subscribe(
  //         (res) => {
  //           if(res.success) {
  //             event.confirm.resolve();
  //           } else {
  //             Swal.fire('Failed to delete Address data','', 'error')
  //           }
  //         },
  //         (error) => {
  //           console.log(error);
  //         }
  //       );
        
  //     }
  //   })

  // }
}
