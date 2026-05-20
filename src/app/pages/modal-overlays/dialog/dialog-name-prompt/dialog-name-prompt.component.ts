import {Component} from '@angular/core';
import {NbDialogConfig, NbDialogRef} from '@nebular/theme';
import {ApiService} from '../../../../services/shared-services/api.service';

@Component({
  selector: 'ngx-dialog-name-prompt',
  templateUrl: 'dialog-name-prompt.component.html',
  styleUrls: ['dialog-name-prompt.component.scss'],
})
export class DialogNamePromptComponent {

  constructor(protected ref: NbDialogRef<DialogNamePromptComponent>,
              private config: NbDialogConfig<DialogNamePromptComponent>,
              private apiService: ApiService) {
  }

  cancel() {
    this.ref.close();
  }

  submit(event) {
    this.apiService.delete('http://localhost:8080/api/employee/' + event.data.id).subscribe(res => {
    }, error => {
      console.log(error);
    });
    this.ref.close();
  }
}
