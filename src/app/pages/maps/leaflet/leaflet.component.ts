import { Component } from '@angular/core';

import * as L from 'leaflet';

@Component({
  selector: 'ngx-leaflet',
  styleUrls: ['./leaflet.component.scss'],
  template: `
    <nb-card>
      <nb-card-header>Leaflet Maps</nb-card-header>
      <nb-card-body>
        <div leaflet [leafletOptions]="options"></div>
      </nb-card-body>
    </nb-card>
  `,
})
export class LeafletComponent {
  
  options = {
    layers: [
      // Base map layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© OpenStreetMap contributors'
      }),

      // Marker layer
      L.marker([23.77476534955943, 90.37150106770257])
          .bindPopup('My Marker')
          .openPopup()
    ],
    zoom: 18,
    center: L.latLng({ lat: 23.77476534955943, lng: 90.37150106770257 }),
  };
}
