import {Component, OnInit, OnDestroy} from '@angular/core';
import {Router} from '@angular/router';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import * as L from 'leaflet';

@Component({
  selector: 'ngx-outstation-desktop',
  templateUrl: './outstation-desktop.component.html',
  styleUrls: ['./outstation-desktop.component.scss']
})
export class OutstationDesktopComponent implements OnInit, OnDestroy {
  locationEnabled = false;
  isLoadingLocation = true;
  locationBlocked = false;
  locationError = '';
  locationStatus = '';
  selectedOffice = '';
  startTime = '';
  endTime = '';
  startTimeDisabled = false;
  endTimeDisabled = false;
  userId: any;
  currentLatitude: number | null = null;
  currentLongitude: number | null = null;

  private retryCount = 0;
  private leafletMap: any;
  private leafletMarker: any;
  private zoom = 15;
  private autoReloadTimer: any;

  officeNames: string[] = ['CCIE', 'JBC', 'Land', 'NBR', 'BIWTA', 'BTRC', 'NSDA', 'IWM', 'Water Board'];

  constructor(
    private router: Router,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private attendanceService: AttendanceService
  ) {
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    this.checkLocationPermission();
  }

  ngOnDestroy(): void {
    this.leafletMap?.remove();
    this.leafletMap = null;
    this.leafletMarker = null;
    this.clearAutoReloadTimer();
  }

  checkLocationPermission(): void {
    this.isLoadingLocation = true;
    this.locationBlocked = false;
    this.locationError = '';
    this.locationStatus = '';
    this.retryCount = 0;

    if (!navigator.geolocation) {
      this.handleLocationError('Geolocation is not supported by this browser.');
      return;
    }

    this.requestLocationAccess();
  }

  retryLocationAccess(): void {
    this.locationError = '';
    this.locationBlocked = false;
    this.checkLocationPermission();
  }

  async refreshLocation(): Promise<void> {
    this.isLoadingLocation = true;
    this.locationError = '';
    this.locationStatus = 'Attempting to get precise GPS location...';

    try {
      const position = await this.tryGetLocation(true);
      this.locationStatus = 'Location obtained successfully';
      this.handleLocationSuccess(position, true);
    } catch {
      this.locationStatus = 'GPS unavailable, trying network-based location...';
      try {
        const position = await this.tryGetLocation(false);
        this.locationStatus = 'Location obtained successfully';
        this.handleLocationSuccess(position, true);
      } catch (error: any) {
        this.locationStatus = '';
        this.handleGeolocationError(error);
      }
    }
  }

  setStartTime(): void {
    this.startTime = this.getCurrentTime();
    this.startTimeDisabled = true;
    this.endTimeDisabled = true;
  }

  setEndTime(): void {
    this.endTime = this.getCurrentTime();
    this.endTimeDisabled = true;
    this.startTimeDisabled = true;
  }

  onSubmit(): void {
    this.clearAutoReloadTimer();

    const errors = [
      this.locationBlocked && 'Location access is blocked. Please enable location services to continue.',
      !this.locationEnabled && !this.locationBlocked && 'Getting location... Please wait.',
      !this.selectedOffice && 'Please select an office.',
      !this.startTime && !this.endTime && 'Please set at least one time (start time or end time).',
      this.startTime && this.endTime && this.startTime >= this.endTime && 'End time must be after start time.',
      (!this.currentLatitude || !this.currentLongitude) && !this.locationBlocked ? 'Location not available. Please enable location services.' : null
    ].filter(Boolean);

    if (errors.length) {
      this.alertService.showErrorAlert(errors[0] as string);
      return;
    }

    const submitRequests: (() => Promise<void>)[] = [];
    if (this.startTime) submitRequests.push(() => this.submitRequest(true));
    if (this.endTime) submitRequests.push(() => this.submitRequest(false));

    this.executeSequentially(submitRequests);
  }

  goBack(): void {
    this.router.navigate(['/pages/dashboard/home']);
  }

  initializeMap(): void {
    if (!this.currentLatitude || !this.currentLongitude) return;

    const container = document.getElementById('locationMap');
    if (!container) return;

    this.leafletMap?.remove();
    this.leafletMap = L.map(container).setView([this.currentLatitude, this.currentLongitude], this.zoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.leafletMap);

    const icon = new L.Icon({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    this.leafletMarker = L.marker([this.currentLatitude, this.currentLongitude], {icon})
      .addTo(this.leafletMap)
      .bindPopup('Your Current Location')
      .openPopup();

    setTimeout(() => this.leafletMap?.invalidateSize(), 200);
  }

  private startAutoReloadTimer(): void {
    this.clearAutoReloadTimer();
    this.autoReloadTimer = setTimeout(() => window.location.reload(), 120000);
  }

  private clearAutoReloadTimer(): void {
    if (this.autoReloadTimer) {
      clearTimeout(this.autoReloadTimer);
      this.autoReloadTimer = null;
    }
  }

  private async requestLocationAccess(): Promise<void> {
    this.locationStatus = 'Attempting to get precise GPS location...';
    try {
      const position = await this.tryGetLocation(true);
      this.locationStatus = 'Location obtained successfully';
      this.handleLocationSuccess(position);
    } catch {
      this.locationStatus = 'GPS unavailable, trying network-based location...';
      try {
        const position = await this.tryGetLocation(false);
        this.locationStatus = 'Location obtained successfully';
        this.handleLocationSuccess(position);
      } catch (error: any) {
        this.retryCount++;
        if (this.retryCount < 2) {
          this.locationStatus = `Retrying... (attempt ${this.retryCount + 1}/2)`;
          setTimeout(() => this.requestLocationAccess(), 2000);
        } else {
          this.locationStatus = '';
          this.handleGeolocationError(error);
        }
      }
    }
  }

  private tryGetLocation(highAccuracy: boolean): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: highAccuracy,
        timeout: highAccuracy ? 10000 : 30000,
        maximumAge: 0
      });
    });
  }

  private handleLocationSuccess(position: GeolocationPosition, showMessage = false): void {
    const { latitude, longitude, accuracy } = position.coords;

    if (accuracy > 1500) {
      this.locationError = 'Location accuracy is too low. Please try using a mobile device with GPS, or ensure your system location services are enabled.';
      this.locationEnabled = false;
      this.isLoadingLocation = false;
      this.locationStatus = '';
      return;
    }

    this.retryCount = 0;
    this.currentLatitude = latitude;
    this.currentLongitude = longitude;
    this.locationEnabled = true;
    this.locationBlocked = false;
    this.isLoadingLocation = false;
    this.locationError = '';
    this.locationStatus = '';

    setTimeout(() => this.initializeMap(), 100);
    this.startAutoReloadTimer();

    if (showMessage) {
      this.alertService.showSuccessAlertMessage('Location refreshed successfully. You can now try submitting again.');
    }
  }

  private handleGeolocationError(error: GeolocationPositionError): void {
    this.isLoadingLocation = false;
    this.locationStatus = '';

    switch (error.code) {
      case error.PERMISSION_DENIED:
        this.handleLocationBlocked();
        break;
      case error.POSITION_UNAVAILABLE:
        this.locationError = 'Location is unavailable. If you are using a laptop without GPS, please ensure system location services are enabled in your operating system settings, or try using a mobile device.';
        break;
      case error.TIMEOUT:
        this.locationError = 'Location request timed out. Please check your internet connection and ensure location services are enabled in your browser and operating system.';
        break;
      default:
        this.locationError = 'An error occurred while retrieving your location. Please try refreshing the page or use a mobile device.';
        break;
    }
  }

  private handleLocationBlocked(): void {
    this.locationEnabled = false;
    this.locationBlocked = true;
    this.isLoadingLocation = false;
    this.locationError = 'Location access is blocked. Please enable location permissions in your browser.';
  }

  private handleLocationError(message: string): void {
    this.locationError = message;
    this.locationEnabled = false;
    this.isLoadingLocation = false;
  }

  private getCurrentTime(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  private submitRequest(isStart: boolean): Promise<void> {
    return new Promise((resolve, reject) => {
      const requestData = {
        employeeId: this.userId?.id,
        isStart,
        workStartStation: isStart ? this.selectedOffice : null,
        workStartLatitude: isStart ? this.currentLatitude!.toString() : null,
        workStartLongitude: isStart ? this.currentLongitude!.toString() : null,
        workEndStation: !isStart ? this.selectedOffice : null,
        workEndLatitude: !isStart ? this.currentLatitude!.toString() : null,
        workEndLongitude: !isStart ? this.currentLongitude!.toString() : null
      };

      this.attendanceService.saveOutstationAttendance(requestData).subscribe(
        () => resolve(),
        (error) => {
          this.alertService.showErrorAlert(
            error?.error?.message || `Failed to submit outstation ${isStart ? 'check-in' : 'check-out'}. Please try again.`
          );
          reject(error);
        }
      );
    });
  }

  private async executeSequentially(requests: (() => Promise<void>)[]): Promise<void> {
    try {
      for (const request of requests) {
        await request();
      }
      const message = requests.length === 2
        ? 'Outstation check-in and check-out submitted successfully.'
        : `Outstation ${this.startTime ? 'check-in' : 'check-out'} submitted successfully.`;
      this.alertService.showSuccessAlertMessage(message);
      this.resetForm();
      setTimeout(() => this.router.navigate(['/pages/dashboard/home']), 1500);
    } catch {
      // Error handled in submitRequest
    }
  }

  private resetForm(): void {
    this.selectedOffice = '';
    this.startTime = '';
    this.endTime = '';
    this.startTimeDisabled = false;
    this.endTimeDisabled = false;
  }
}
