import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { Vehicle, VehicleStatus } from '../../core/vehicle.model';

const BOGOTA: L.LatLngTuple = [4.65, -74.08];

const STATUS_COLOR: Record<VehicleStatus, string> = {
  'En movimiento': '#16a34a',
  Detenido: '#d97706',
  'Sin señal': '#dc2626',
};

@Component({
  selector: 'app-vehicle-map',
  templateUrl: './vehicle-map.html',
  styleUrl: './vehicle-map.css',
})
export class VehicleMap implements AfterViewInit, OnDestroy {
  readonly vehicles = input.required<Vehicle[]>();

  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');
  private map?: L.Map;
  private readonly markers = new Map<string, L.Marker>();

  constructor() {
    effect(() => this.syncMarkers(this.vehicles()));
  }

  ngAfterViewInit(): void {
    this.map = L.map(this.container().nativeElement).setView(BOGOTA, 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    this.syncMarkers(this.vehicles());
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private syncMarkers(vehicles: Vehicle[]): void {
    if (!this.map) return;

    const currentIds = new Set(vehicles.map((v) => v.vehicle_id));
    this.removeStaleMarkers(currentIds);

    for (const vehicle of vehicles) {
      this.upsertMarker(vehicle);
    }
  }

  private upsertMarker(vehicle: Vehicle): void {
    const position: L.LatLngTuple = [vehicle.last_lat, vehicle.last_lng];
    const icon = this.buildIcon(vehicle.status);
    const popup = `<strong>${vehicle.vehicle_id}</strong><br>${vehicle.status}`;
    const existing = this.markers.get(vehicle.vehicle_id);

    if (existing) {
      existing.setLatLng(position).setIcon(icon).setPopupContent(popup);
      return;
    }

    const marker = L.marker(position, { icon }).bindPopup(popup).addTo(this.map!);
    this.markers.set(vehicle.vehicle_id, marker);
  }

  private removeStaleMarkers(currentIds: Set<string>): void {
    for (const [id, marker] of this.markers) {
      if (!currentIds.has(id)) {
        marker.remove();
        this.markers.delete(id);
      }
    }
  }

  private buildIcon(status: VehicleStatus): L.DivIcon {
    return L.divIcon({
      className: 'vehicle-marker',
      html: `<span style="background:${STATUS_COLOR[status]}"></span>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });
  }
}
