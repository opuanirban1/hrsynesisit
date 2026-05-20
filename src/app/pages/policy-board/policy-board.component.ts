import { Component, OnInit, HostListener } from "@angular/core";
import { FileService } from "../../services/shared-services/file.service";
import { AlertService } from "../../services/shared-services/alert.service";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { PolicyService } from "../../services/module-based-services/policy.service";
import { Router } from "@angular/router";
import { AuthenticationService } from "../../authentication/authentication.service";
import { NoticeService } from "../../services/module-based-services/notice.service";
import { NbDialogService } from "@nebular/theme";

@Component({
  selector: "ngx-ploicy-board",
  templateUrl: "./policy-board.component.html",
  styleUrls: ["./policy-board.component.scss"],
})
export class PolicyBoardComponent implements OnInit {

  onRightClickOverlay(event: MouseEvent) {
    event.preventDefault(); // Prevent context menu on the overlay
  }

  categories = [];
  policyForm: FormGroup;
  disableSubmit: boolean = true;
  policyList = [];
  welfareList = [];
  selectedIndex = null;
  selectedValue = '';
  userRole = null;

  policyId: string;
  file: File | null = null;
  fileName: string | null = null;
  fileUri: string | null = null;
  documentUrl: string | null = null;
  showDocument: boolean = false;
  selectedDocumentType: string | null = null;
  isBlobUrl: boolean = false; // Flag to track if the current URL is a blob URL
  isLoading: boolean = false; // Flag to track if a document is being loaded
  policyTypes = [
    { value: 'POLICY', label: 'Policies & Governance' },
    { value: 'EMPLOYEE_WELFARE', label: 'Employee Welfare' },
    { value: 'OTHER', label: 'Other Circular' }];


  constructor(
    private fileService: FileService,
    private alertService: AlertService,
    private service: PolicyService,
    private authService: AuthenticationService,
    private router: Router,
    private noticeService: NoticeService,
    private fb: FormBuilder,
    private dialogService: NbDialogService) {}

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.policyForm = this.fb.group({
      policyType: [null, Validators.required], // Added the required validator for the headline field
    });

  }

  find() {
    const selectedPolicyType = this.policyTypes.find(type => type.value === this.policyForm.value.policyType);
    this.selectedValue = selectedPolicyType ? selectedPolicyType.label : 'Policy';


    this.service.findByPolicyType(this.policyForm.value.policyType).subscribe(
      (value) => {
        console.log(value);
        if (value) {
          // Reset both lists
          this.policyList = [];
          this.welfareList = [];

          // Filter the results based on policyType
          if (this.policyForm.value.policyType === 'POLICY') {
            this.policyList = value;
          } else if (this.policyForm.value.policyType === 'EMPLOYEE_WELFARE') {
            this.policyList = value;
          } else {
            // For 'OTHER' or any other type, put in policyList
            this.policyList = value;
          }
        } else if (!value || value?.length === 0) {
          this.alertService.showSuccessAlertMessage(
            "No Policy Found Under This Category"
          );
          this.policyList = [];
          this.welfareList = [];
        }
      },
      (error) => {
        this.alertService.showErrorAlert("Unable to find Policy");
      }
    );
  }

  reset() {
    this.policyForm.reset();
  }

  redirectToCreate() {
    this.router.navigate(["/pages/create-policy"]);
  }

  redirectToUpdate() {
    this.router.navigate(["/pages/update-policy"]);
  }
  downloadDoc(employeeAttachment: any, i) {
    this.noticeService.getAttachment(employeeAttachment.id).subscribe(
      (value) => {
        this.fileService
          .downloadFile(
            value.body.replyMessage.fileName,
            value.body.replyMessage.file,
            value.body.replyMessage.extension)
          .then(() => {
            const alert = this.alertService.showSuccessAlertMessage(
              `download successfully`);
            // Use window.setTimeout instead of setTimeout for more reliable timing
            window.setTimeout(() => {
              this.alertService.hideAlert();
            }, 3000);
          });
      },
      (error) => {
        // Hide loading indicator
        this.isLoading = false;

        this.alertService.showErrorAlert(
          "Error occurred while getting Notice for: " + this.policyList[i].category);
      });
  }
  /**
   * Clean up resources when document viewer is closed
   */
  closeDocumentViewer() {
    // If the current URL is a blob URL, revoke it to free up memory
    if (this.isBlobUrl && this.documentUrl) {
      URL.revokeObjectURL(this.documentUrl);
      console.log('Blob URL revoked:', this.documentUrl);
    }

    // Reset document display state
    this.showDocument = false;
    this.documentUrl = null;
    this.isBlobUrl = false;
    this.isLoading = false;
  }

  /**
   * View a document from an attachment
   * @param employeeAttachment The attachment object
   * @param i The index of the policy in the list
   * @param isWelfare Whether this is a welfare policy
   */
  viewDoc(employeeAttachment: any, i, isWelfare = false) {
    // Clean up any existing document viewer
    this.closeDocumentViewer();

    // Show loading indicator
    this.isLoading = true;

    this.noticeService.getAttachment(employeeAttachment.id).subscribe(
      (value) => {
        if (value?.body?.replyMessage) {
          const fileName = value.body.replyMessage.fileName;
          const fileContent = value.body.replyMessage.file;
          const fileExtension = value.body.replyMessage.extension;

          // Set document type for iframe
          this.selectedDocumentType = fileExtension;

          // Create document URL for iframe
          this.documentUrl = this.fileService.getDocumentUrl(fileContent, fileExtension);
console.log('ksjdfh : ' + this.documentUrl);
          // Check if this is a blob URL (for doc/docx files)
          this.isBlobUrl = this.documentUrl.startsWith('blob:');

          // Show the document
          this.showDocument = true;

          // Hide loading indicator
          this.isLoading = false;

          // Show success message
          const alert = this.alertService.showSuccessAlertMessage(`Document loaded successfully`);
          window.setTimeout(() => {
            this.alertService.hideAlert();
          }, 3000);
        }
      },
      (error) => {
        // Hide loading indicator
        this.isLoading = false;

        this.alertService.showErrorAlert(
          "Error occurred while getting Notice for: " + this.policyList[i].category);
      });
  }

  editPolicy(item: any, index: number): void {
    console.log("Editing policy:", item, "at index:", index);
    this.router.navigate(["/pages/create-policy"], {
      queryParams: { policyId: item.id },
    });
  }
}
