import {Component, Input, OnChanges, OnInit} from '@angular/core';
import {Colors, Enabled, PageFitMode, ShapeType, Size, Thickness} from 'ngx-basic-primitives';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {AlertService} from '../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-organo-child',
  templateUrl: './organo-child.component.html',
  styleUrls: ['./organo-child.component.scss']
})
export class OrganoChildComponent implements OnInit, OnChanges {

  @Input() departmentId: number;
  @Input() departmentName: number;

  title = 'First Organizational Chart';
  PageFitMode = PageFitMode;
  Enabled = Enabled;
  items = [];
  unassignedItems = [];
  loading = false;
  minSize = new Size(700, 700);
  size: Size = new Size(1500, 1300);
  labelFontSize = "50px";
  frameInnerPadding = new Thickness(20, 20, 20, 20);
  shapeType = ShapeType.Circle;
  itemTitleFontSize: '18px';
  red = Colors.DarkRed;

  constructor(private employeeService: EmployeeService, private alertService: AlertService) {
  }

  ngOnInit(): void {
    this.generateOrgranogram();
  }

  ngOnChanges(): void {
    this.generateOrgranogram();
  }

  private generateOrgranogram() {
    if (this.departmentId) {
      this.loading = true;
      this.employeeService.generateOrganogram(this.departmentId).subscribe(item => {
        const allItems = item.replyMessage || [];
        
        if (allItems.length === 0) {
          this.items = [];
          this.unassignedItems = [];
          this.alertService.showSuccessAlertMessage('No data found');
        } else {
          this.processItems(allItems);
        }
        
        this.loading = false;
      }, error => {
        this.alertService.showErrorAlert('Error Occurred while generating organization diagram for :' + this.departmentName);
        this.loading = false;
      });
    } else {
      this.items = [];
      this.unassignedItems = [];
    }
  }

  private processItems(allItems: any[]) {
    const validIds = new Set(allItems.map(item => item.id));
    const validItems = [];
    const invalidItems = [];

    allItems.forEach(item => {
      if (item.parent === null || validIds.has(item.parent)) {
        validItems.push(item);
      } else {
        invalidItems.push({ ...item, parent: null });
      }
    });

    // Main organogram items
    this.items = validItems;

    // Unassigned items section
    this.unassignedItems = invalidItems;
  }

  protected readonly Size = Size;
  protected readonly ShapeType = ShapeType;
}