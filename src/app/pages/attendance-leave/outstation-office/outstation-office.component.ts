import {Component, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-outstation-office',
  templateUrl: './outstation-office.component.html',
  styleUrls: ['./outstation-office.component.scss']
})
export class OutstationOfficeComponent implements OnInit {

  location: any;

  constructor() {
  }

  ngOnInit(): void {

    this.getCurrentLocation().then(pos => {
      console.log(`Positon: ${pos.lng} ${pos.lat}`);
    });
  }


  getCurrentLocation(): Promise<any> {
    if (navigator.geolocation) {

      return new Promise((resolve, reject) => {

        navigator.geolocation.getCurrentPosition(position => {

            resolve({lng: position.coords.longitude, lat: position.coords.latitude});
          },
          err => {
            reject(err);
          });
      });
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }


  // Default to the example coordinates: lng, lat (Dhaka area as sample)
  // lng: number = 90.3970816;
  // lat: number = 23.7535232;
  //
  // mapUrl!: SafeResourceUrl;
  //
  // constructor(private sanitizer: DomSanitizer) {}
  //
  // ngOnInit(): void {
  //   this.updateMapUrl();
  // }
  //
  // // Helper to set coordinates and refresh map
  // setCoordinates(lng: number, lat: number): void {
  //   this.lng = lng;
  //   this.lat = lat;
  //   this.updateMapUrl();
  // }
  //
  // // Optional: Use browser geolocation to set current location
  // setToCurrentLocation(): void {
  //   this.getCurrentLocation().then(pos => {
  //     this.setCoordinates(pos.lng, pos.lat);
  //   }).catch(err => {
  //     console.error('Unable to get current location', err);
  //     alert('Unable to get current location. Please allow location access in your browser.');
  //   });
  // }
  //
  // // Build a safe Google Maps embed URL without requiring an API key
  // private updateMapUrl(): void {
  //   const url = `https://www.google.com/maps?q=${this.lat},${this.lng}&z=16&output=embed`;
  //   this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  // }
  //
  // private getCurrentLocation(): Promise<{ lng: number; lat: number; }> {
  //   return new Promise((resolve, reject) => {
  //     if (!navigator.geolocation) {
  //       reject(new Error('Geolocation is not supported by this browser.'));
  //       return;
  //     }
  //     navigator.geolocation.getCurrentPosition(
  //       position => {
  //         resolve({ lng: position.coords.longitude, lat: position.coords.latitude });
  //       },
  //       error => reject(error),
  //     );
  //   });
  // }
}
