import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup} from '@angular/forms';
import {LocalDataSource} from 'ng2-smart-table';
import {AlertService} from '../../services/shared-services/alert.service';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {ApiService} from '../../services/shared-services/api.service';
import {CustomEditorComponent} from '../employees/custom-editor/custom-editor.component';
import {CustomValueComponent} from '../employees/custom-value/custom-value.component';

@Component({
  selector: 'ngx-administration',
  templateUrl: './administration.component.html',
  styleUrls: ['./administration.component.scss'],
})
export class AdministrationComponent implements OnInit {

  serviceUrl: string;
  hideDepartmentForm: boolean = true;
  hideDesignationForm: boolean = true;
  departmentSource: any = new LocalDataSource();
  designationSource: any = new LocalDataSource();
  file: File;
  headers: any;
  options: string[];
  departments: any[] = [];

  departmentForm = new FormGroup({
    longName: new FormControl(''),
    shortName: new FormControl(''),
    // departmentHead: new FormControl(''),
  });

  designationForm = new FormGroup({
    longName: new FormControl(''),
    shortName: new FormControl(''),
    department: new FormControl(''),
  });


  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getAllDepartments();
    this.getAllDesignations();
  }


  departmentSettings = {
    hideSubHeader: false,
    selectedRowIndex: -1,
    // edit: {
    //   editButtonContent: '<i class="nb-edit"></i>',
    //   saveButtonContent: '<i class="nb-checkmark"></i>',
    //   cancelButtonContent: '<i class="nb-close"></i>',
    //   confirmSave: true,
    // },
    // delete: {
    //   deleteButtonContent: '<i class="nb-trash"></i>',
    //   confirmDelete: true,
    // },
    columns: {
      id: {
        title: 'Department ID',
        type: 'string',
        filter: false,
        sort: false,
      },
      longName: {
        title: 'Department Name',
        type: 'string',
        filter: true,
        sort: false,
      },
      shortName: {
        title: 'Short Name',
        type: 'string',
        filter: false,
        sort: false,
      },
      // departmentHead: {
      //   title: "Short Name",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },

    },
    actions: {
      add: false,
      edit: false,
      delete: false,
      position: 'right',
    },
    attr: {
      class: 'smart-table',
    },

  };

  designationSettings = {
    hideSubHeader: false,
    selectedRowIndex: -1,
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmSave: true,
    },
    delete: {
      deleteButtonContent: '<i class="nb-trash"></i>',
      confirmDelete: true,
    },
    columns: {
      index: {
        title: 'SL NO',
        type: 'text',
        valuePrepareFunction: (value, row, cell) => {
          return (cell.row.index + 1);
        },
        filter: false,
      },
      longName: {
        title: 'Designation Name',
        type: 'custom',
        filter: true,
        sort: true,
        renderComponent: CustomValueComponent,
      },
      shortName: {
        title: 'Short Name',
        type: 'string',
        filter: true,
        sort: false,
      },
      departmentName: {
        title: 'Department',
        type: 'custom',
        sort: false,
        filter: true,
        editable: false,
        renderComponent: CustomValueComponent,
      },
      // departmentHead: {
      //   title: "Short Name",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },

    },
    actions: {
      add: false,
      position: 'right',
    },
    attr: {
      class: 'smart-table',
    },
    pager: {
      perPage: 50,
    },

  };

  getAllDepartments() {
    this.apiService.get(this.serviceUrl + '/department').subscribe(
      (res) => {
        this.departments = res.replyMessage;
        this.departmentSource = this.departments;
      },
      (error) => {
      },
    );
  }

  getAllDesignations() {
    this.apiService.get(this.serviceUrl + '/designation').subscribe(
      (res) => {
        this.designationSource = res.replyMessage;
      },
      (error) => {
      },
    );
  }

  onDepartmentClick() {
    this.hideDepartmentForm = !this.hideDepartmentForm;
  }

  onDesignationClick() {
    this.hideDesignationForm = !this.hideDesignationForm;
  }

  onDepartmentSubmit() {
    this.apiService.post(this.serviceUrl + '/department', this.departmentForm.value).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert('saved', 'Department');
          this.departmentForm.reset();
          this.ngOnInit();
        } else {
          this.alertService.showErrorAlert(res.replyMessage, 'Department');
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      },
    );
  }

  onDesignationSubmit() {
    this.apiService.post(this.serviceUrl + '/designation', this.designationForm.value).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert('saved', 'Designation');
          this.designationForm.reset();
          this.ngOnInit();
        } else {
          this.alertService.showErrorAlert(res.replyMessage, 'Designation');
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      },
    );
  }

  onEditDepartment(event) {
    this.apiService.put(this.serviceUrl + '/department/' + event.newData.id, event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert('updated', 'Department');
        } else {
          this.alertService.showErrorAlert('update', 'Department');
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      },
    );
    event.confirm.resolve();
  }

  onDepartmentDeleteConfirm(event) {
    this.alertService.showWarningAlert(null).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + '/department/' + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert('deleted', 'Department');
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert('delete', 'Department');
            }
          },
          (error) => {
            this.alertService.showGeneralErrorAlert();
          },
        );

      }
    });

  }

  onEditDesignation(event) {
    this.apiService.put(this.serviceUrl + '/designation/' + event.newData.id, event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert('updated', 'Designation');
        } else {
          this.alertService.showErrorAlert('update', 'Designation');
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      },
    );
    event.confirm.resolve();
  }


  onDesignationDeleteConfirm(event) {
    this.alertService.showWarningAlert(null).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + '/designation/' + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert('deleted', 'Designation');
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert('delete', 'Designation');
            }
          },
          (error) => {
            this.alertService.showGeneralErrorAlert();
          },
        );

      }
    });

  }
}

