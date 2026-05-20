import {Injectable} from '@angular/core';
import {ApiUrlService} from './api-url.service';
import {ApiService} from './api.service';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {AlertService} from './alert.service';
import {Observable} from 'rxjs';
import {API_URLS} from '../../constants/api-urls';

@Injectable({
  providedIn: 'root',
})
export class FileService {

  serviceUrl: String;
  options: any;

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService) {
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
  }

  private generateHeaders(): Headers {
    const headers = new Headers();
    headers.append('Content-Type', 'multipart/form-data');
    return headers;
  }

  saveUserRoleInfo(uploadProfilePicture: any): Observable<any> {
    // const url = `${this.serviceUrl+''}`;
    return this.apiService.post(this.serviceUrl + '/file/upload-profile-picture', uploadProfilePicture);
  }

  private jsonToSheet(jsonData: any, columnHeader?: any) {
    return XLSX.utils.json_to_sheet(jsonData);
  }

  uploadFile(fileToUpload: File, folderName: string, attachmentType?: string, employeeId?: string, eId?: string) {
    const formData: FormData = new FormData();
    const metadata = {};

    formData.append('file', fileToUpload, fileToUpload.name);
    formData.append('folderName', folderName);
    formData.append('attachmentType', attachmentType);
    formData.append('employeeId', employeeId);
    formData.append('e_id', eId);
    this.options = ({
      headers: this.generateHeaders(),
    });
    this.apiService.post(this.serviceUrl + '/file/upload', formData, this.options).subscribe(
      res => {
        return res.success;
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while uploading file: ' + attachmentType);
      },
    );

  }

  uploadFileForEmployee(fileToUpload: File, folderName: string, attachmentType?: string,
                        employeeId?: string, eId?: string): Observable<any> {
    const formData: FormData = new FormData();
    const metadata = {};
    formData.append('file', fileToUpload, fileToUpload?.name);
    formData.append('folderName', folderName);
    formData.append('attachmentType', attachmentType);
    formData.append('employeeId', employeeId);
    formData.append('e_id', eId);
    this.options = ({
      headers: this.generateHeaders(),
    });
    return this.apiService.post(this.serviceUrl + '/file/upload-employee', formData, this.options);
  }

  generateAndDownloadExcelFile(
    data: any,
    fileName: string,
    columnHeader?: any,
    specificRow?: any,
    customRow?: any,
    containsColspan?: boolean,
  ) {
    if (specificRow) {
      // Convert data to a worksheet
      let sheet = XLSX.utils.aoa_to_sheet([columnHeader, ...specificRow]);
      if (customRow) {
        sheet = XLSX.utils.aoa_to_sheet([columnHeader, ...specificRow, ...customRow]);
      }

      // Create a workbook and add the worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');

      // Download the file
      XLSX.writeFile(workbook, `${fileName}.xlsx`);

    } else if (columnHeader) {

      const wb = XLSX.utils.book_new();
      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet([]);
      XLSX.utils.sheet_add_aoa(ws, columnHeader);

      // Starting in the second row to avoid overriding and skipping headers
      XLSX.utils.sheet_add_json(ws, data, {origin: 'A2', skipHeader: true});

      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

      XLSX.writeFile(wb, `${fileName}.xlsx`);
    } else {
      const workbook = XLSX.utils.book_new();
      const sheet = this.jsonToSheet(data, columnHeader);
      XLSX.utils.book_append_sheet(workbook, sheet);
      XLSX.utils.book_append_sheet(workbook, sheet);
      XLSX.writeFile(workbook, `${fileName}.xlsx`);
    }
  }

  public downloadPDF(id: any, filename: string): void {
    const DATA: any = document.getElementById(id);
    html2canvas(DATA).then((canvas) => {
      const FILEURI = canvas.toDataURL('image/png');
      const PDF = new jsPDF('p', 'mm', 'a4');
      const fileWidth = PDF.internal.pageSize.getWidth();
      const fileHeight = PDF.internal.pageSize.getHeight();
      const position = 0;

      PDF.addImage(FILEURI, 'PNG', 0, position, fileWidth, fileHeight);
      PDF.save(filename + '.pdf');
    });
  }

  public async downloadFile(filename, fileLink, fileType) {
    if (window.navigator && window.navigator.msSaveOrOpenBlob) {
      const byteChar = atob(fileLink);
      const byteArray = new Array(byteChar.length);
      for (let i = 0; i < byteChar.length; i++) {
        byteArray[i] = byteChar.charCodeAt(i);
      }
      const uIntArray = new Uint8Array(byteArray);
      const blob = new Blob([uIntArray], {type: `application/${fileType}`});
      window.navigator.msSaveOrOpenBlob(blob, `${filename}`);
    } else {
      // Download PDF in Chrome etc.
      const source = `data:application/${fileType};base64,${fileLink}`;
      const link = document.createElement('a');
      link.href = source;
      link.download = `${filename}`;
      link.click();
    }
  }

  /**
   * Get the correct MIME type for a file extension
   * @param fileType The file extension (e.g., 'pdf', 'docx', 'doc')
   * @returns The corresponding MIME type
   */
  private getMimeType(fileType: string): string {
    // Convert to lowercase to handle any case variations
    const type = fileType.toLowerCase();

    // Map common file extensions to their MIME types
    switch (type) {
      case 'pdf':
        return 'application/pdf';
      case 'doc':
        return 'application/msword';
      case 'docx':
        return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      case 'xls':
        return 'application/vnd.ms-excel';
      case 'xlsx':
        return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      case 'ppt':
        return 'application/vnd.ms-powerpoint';
      case 'pptx':
        return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'gif':
        return 'image/gif';
      case 'txt':
        return 'text/plain';
      case 'html':
      case 'htm':
        return 'text/html';
      case 'csv':
        return 'text/csv';
      case 'rtf':
        return 'application/rtf';
      case 'odt':
        return 'application/vnd.oasis.opendocument.text';
      case 'ods':
        return 'application/vnd.oasis.opendocument.spreadsheet';
      case 'odp':
        return 'application/vnd.oasis.opendocument.presentation';
      default:
        // For unknown types, use a generic application type
        return `application/${type}`;
    }
  }

  /**
   * Get a URL for viewing a document in an iframe
   * Uses blob URLs for all document types for better compatibility
   * @param fileLink The base64 content of the file
   * @param fileType The file extension (e.g., 'pdf', 'docx', 'doc')
   * @returns A URL that can be used in an iframe
   */
  public getDocumentUrl(fileLink, fileType): string {
    // Convert to lowercase to handle any case variations
    const type = fileType.toLowerCase();

    try {
      // Create a blob from the base64 data
      const byteCharacters = atob(fileLink);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const mimeType = this.getMimeType(type);
      const blob = new Blob([byteArray], {type: mimeType});

      // Create a blob URL
      const blobUrl = URL.createObjectURL(blob);

      // Return the blob URL directly - modern browsers can display most document types
      return blobUrl;
    } catch (error) {
      console.error('Error creating blob URL for document:', error);

      // Fallback to data URL if blob creation fails
      const mimeType = this.getMimeType(type);
      return `data:${mimeType};base64,${fileLink}`;
    }
  }

  /**
   * Get a URL for viewing a document in an iframe from a byte array
   * Uses blob URLs for all document types for better compatibility
   * @param byteArray The document content as a byte array
   * @param fileType The file extension (e.g., 'pdf', 'docx', 'doc')
   * @returns A URL that can be used in an iframe
   */
  public getDocumentUrlFromByteArray(byteArray: Uint8Array, fileType: string): string {
    // Convert to lowercase to handle any case variations
    const type = fileType.toLowerCase();

    try {
      // Create a blob directly from the byte array
      const mimeType = this.getMimeType(type);
      const blob = new Blob([byteArray], {type: mimeType});

      // Create a blob URL
      const blobUrl = URL.createObjectURL(blob);

      // Return the blob URL directly - modern browsers can display most document types
      return blobUrl;
    } catch (error) {
      console.error('Error creating blob URL for document:', error);

      // Fallback to data URL if blob creation fails
      // Convert byte array to base64 string first
      const binary = Array.from(byteArray)
        .map(byte => String.fromCharCode(byte))
        .join('');
      const base64String = btoa(binary);
      const mimeType = this.getMimeType(type);

      // Create a data URL that can be used in an iframe
      return `data:${mimeType};base64,${base64String}`;
    }
  }

  noticeUpload(fileToUpload: File, noticeId: any) {
    const formData: FormData = new FormData();
    const metadata = {};

    formData.append('file', fileToUpload, fileToUpload.name);
    formData.append('folderName', 'Notice');
    formData.append('attachmentType', 'notice');
    formData.append('noticeId', noticeId);
    this.options = ({
      headers: this.generateHeaders(),
    });
    return this.apiService.post(this.serviceUrl + '/file/upload/notice', formData, this.options);

  }
}
