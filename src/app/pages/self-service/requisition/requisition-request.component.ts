import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {RequisitionService} from '../../../services/module-based-services/requisition.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {Router} from '@angular/router';
import {Requisition} from './requisition.model';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {API_URLS} from '../../../constants/api-urls';

@Component({
  selector: 'ngx-requisition-request',
  templateUrl: './requisition-request.component.html',
  styleUrls: ['./requisition-request.component.scss']
})
export class RequisitionRequestComponent implements OnInit {
  form: FormGroup;
  user: any;
  serviceUrl: string = '';
  
  skills: string[] = [];
  certifications: string[] = [];
  skillInput: string = '';
  certificationInput: string = '';
  
  employeeTypes: string[] = ['Permanent', 'Contractual', 'Intern'];
  designations: any[] = [];
  departments: any[] = [];
  projects: any[] = [];
  
  educationalQualifications: string[] = [
    "Bachelor's in Business Administration",
    "Bachelor's in Management",
    "Bachelor's in Public Administration",
    "Bachelor's in Economics",
    "Bachelor's in Finance",
    "Bachelor's in Accounting",
    "Bachelor's in Marketing",
    "Bachelor's in Human Resource Management",
    "Bachelor's in Computer Science & Engineering (CSE)",
    "Bachelor's in Software Engineering",
    "Bachelor's in Information Technology (IT)",
    "Bachelor's in Electrical & Electronic Engineering (EEE)",
    "Bachelor's in English / Journalism / Communication",
    "Bachelor's in Fine Arts / Graphic Design",
    "Bachelor's in Supply Chain Management",
    "Master's in Business Administration (MBA)",
    "Master's in Public Administration (MPA)",
    "Master's in Management / HR / Marketing",
    "Master's in Computer Science / IT",
    "Technical/Vocational Diploma (Electrical/IT)",
    "Islamic Studies (Dakhil–Kamil)"
  ];

  constructor(private fb: FormBuilder,
              private requisitionService: RequisitionService,
              private alertService: AlertService,
              private authService: AuthenticationService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private router: Router) {
    this.user = this.authService.getUser();
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      employeeType: ['', Validators.required],
      designation: ['', Validators.required],
      department: ['', Validators.required],
      project: ['', Validators.required],
      requiredPosition: ['', [Validators.required, Validators.min(1)]],
      replacementName: [''],
      requiredJoiningDate: ['', Validators.required],
      educationalQualifications: [[], Validators.required],
      yearsOfExperience: ['', [Validators.required, Validators.min(0)]],
      jobDescription: ['', Validators.required],
    });
    
    this.loadDesignations();
    this.loadDepartments();
    this.loadProjects();
  }
  
  onSkillInput(event: any): void {
    const value = event.target.value;
    if (value.includes(',')) {
      const newSkill = value.replace(/,/g, '').trim();
      if (newSkill && !this.skills.includes(newSkill)) {
        this.skills.push(newSkill);
      }
      this.skillInput = '';
    }
  }
  
  onSkillKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      const value = this.skillInput.trim();
      if (value && !this.skills.includes(value)) {
        this.skills.push(value);
        this.skillInput = '';
      }
    }
  }
  
  removeSkill(index: number): void {
    this.skills.splice(index, 1);
  }
  
  onCertificationInput(event: any): void {
    const value = event.target.value;
    if (value.includes(',')) {
      const newCert = value.replace(/,/g, '').trim();
      if (newCert && !this.certifications.includes(newCert)) {
        this.certifications.push(newCert);
      }
      this.certificationInput = '';
    }
  }
  
  onCertificationKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      const value = this.certificationInput.trim();
      if (value && !this.certifications.includes(value)) {
        this.certifications.push(value);
        this.certificationInput = '';
      }
    }
  }
  
  removeCertification(index: number): void {
    this.certifications.splice(index, 1);
  }
  
  loadDesignations() {
    const url = `${this.serviceUrl}${API_URLS.DESIGNATION.GET_ALL}`;
    this.apiService.get(url).subscribe({
      next: (res: any) => {
        this.designations = res.replyMessage || [];
      },
      error: (err) => {
        this.alertService.showErrorAlert('Failed to load designations');
      }
    });
  }
  
  loadDepartments() {
    const url = `${this.serviceUrl}${API_URLS.DEPARTMENT.GET_ALL}`;
    this.apiService.get(url).subscribe({
      next: (res: any) => {
        this.departments = res.replyMessage || [];
      },
      error: (err) => {
        this.alertService.showErrorAlert('Failed to load departments');
      }
    });
  }
  
  loadProjects() {
    this.requisitionService.getProjectList().subscribe({
      next: (res: any) => {
        this.projects = res.replyMessage || [];
       
        this.projects.sort((a, b) => {
          const nameA = (a.name || '').toLowerCase();
          const nameB = (b.name || '').toLowerCase();
          return nameA.localeCompare(nameB);
        });
      },
      error: (err) => {
        this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to load projects');
      }
    });
  }

  save() {
    
    if (this.skills.length === 0) {
      this.alertService.showErrorAlert('Please add at least one skill');
      return;
    }
    
    if (this.form.valid) {
      const formValue = this.form.value;
      
      const payload: Requisition = {
        ...formValue,
        educationalQualifications: Array.isArray(formValue.educationalQualifications) 
          ? formValue.educationalQualifications.join(' / ') 
          : formValue.educationalQualifications,
        skills: this.skills.join(', '),
        certifications: this.certifications.join(', ')
      };
      
      this.requisitionService.create(payload).subscribe({
        next: (res) => {
          this.alertService.showSuccessAlertMessage(res.replyMessage || 'Requisition created');
          this.form.reset({educationalQualifications: []});
          this.skills = [];
          this.certifications = [];
          this.skillInput = '';
          this.certificationInput = '';
          this.router.navigate(['/pages/self-service/requisition/list']);
        },
        error: (err) => {
          this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to create requisition');
        }
      });
    } else {
      this.alertService.showErrorAlert('Please fill all required fields');
    }
  }
}
