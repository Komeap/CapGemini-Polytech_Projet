import { AfterViewInit, Component, OnDestroy, signal } from '@angular/core';
import * as L from 'leaflet';
import { Terrain } from '../models/terrain.model';
import { TerrainService } from '../services/terrain.service';

type Coordinates = [number, number];

@Component({
  selector: 'app-map',
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">Localisation</p>
        <h1>Carte des terrains</h1>
        <p>Les marqueurs utilisent les coordonnées enregistrées pour chaque terrain.</p>
      </div>
    </section>

    @if (errorMessage()) {
      <p class="notice notice-error" role="alert">{{ errorMessage() }}</p>
    } @else if (loading()) {
      <p class="notice notice-info" role="status">Chargement des terrains…</p>
    } @else if (invalidCoordinates() > 0) {
      <p class="notice notice-info" role="status">
        {{ invalidCoordinates() }} terrain(s) ignoré(s) : les coordonnées doivent être au format
        latitude, longitude (ex. 48.8566, 2.3522).
      </p>
    }

    <section class="panel map-panel" aria-label="Carte interactive des terrains">
      <div id="terrain-map" class="map" role="application" aria-label="Carte OpenStreetMap"></div>
      <p class="map-caption">
        Fond de carte ©
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
          OpenStreetMap
        </a>
        · {{ markerCount() }} terrain(s) localisé(s)
      </p>
    </section>
  `,
  styles: `
    .page-heading {
      margin-bottom: 1.5rem;
    }
    .page-heading h1 {
      color: #102a43;
      font-size: clamp(2rem, 5vw, 2.8rem);
      margin: 0;
    }
    .page-heading p:not(.eyebrow) {
      color: #526579;
      margin: 0.5rem 0 0;
    }
    .eyebrow {
      color: #168474;
      font-size: 0.73rem;
      font-weight: 750;
      letter-spacing: 0.11em;
      margin: 0 0 0.45rem;
      text-transform: uppercase;
    }
    .panel {
      background: #fff;
      border: 1px solid #e1e8ef;
      border-radius: 0.9rem;
      box-shadow: 0 8px 26px rgb(16 42 67 / 5%);
      padding: 1rem;
    }
    .map {
      border-radius: 0.55rem;
      height: min(65vh, 620px);
      min-height: 360px;
    }
    .map-caption {
      color: #526579;
      font-size: 0.82rem;
      margin: 0.8rem 0 0;
    }
    .map-caption a {
      color: #12695f;
    }
    .notice {
      border-radius: 0.65rem;
      line-height: 1.55;
      margin: 0 0 1.2rem;
      padding: 0.9rem 1rem;
    }
    .notice-error {
      background: #fff1f0;
      border: 1px solid #f4c8c5;
      color: #852d2b;
    }
    .notice-info {
      background: #edf5fb;
      border: 1px solid #c8ddeb;
      color: #244e68;
    }
  `,
})
export class MapComponent implements AfterViewInit, OnDestroy {
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly invalidCoordinates = signal(0);
  readonly markerCount = signal(0);

  private map?: L.Map;
  private readonly markers = L.featureGroup();

  constructor(private readonly terrainService: TerrainService) {}

  ngAfterViewInit(): void {
    this.map = L.map('terrain-map', { zoomControl: true }).setView([46.6, 2.4], 6);
    this.markers.addTo(this.map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.terrainService.getAll().subscribe({
      next: (terrains) => this.showTerrains(terrains),
      error: (error: unknown) => {
        console.error('Échec du chargement des terrains pour la carte.', error);
        this.loading.set(false);
        this.errorMessage.set(
          'Impossible de charger la carte. Vérifie que le backend est démarré.',
        );
      },
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private showTerrains(terrains: Terrain[]): void {
    this.markers.clearLayers();
    let invalidCoordinates = 0;

    for (const terrain of terrains) {
      const location = this.parseCoordinates(terrain.coordonnees?.geolocalisation);
      if (!location) {
        invalidCoordinates += 1;
        continue;
      }

      const marker = L.circleMarker(location, {
        color: '#12695f',
        fillColor: '#35b79e',
        fillOpacity: 0.9,
        radius: 9,
        weight: 2,
      });
      const popup = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = terrain.nom;
      const details = document.createElement('p');
      details.textContent = `Capacité : ${terrain.capacite}`;
      popup.append(title, details);
      marker.bindPopup(popup);
      marker.addTo(this.markers);
    }

    this.invalidCoordinates.set(invalidCoordinates);
    this.markerCount.set(this.markers.getLayers().length);
    this.loading.set(false);
    if (this.markerCount() > 0) this.map?.fitBounds(this.markers.getBounds().pad(0.15));
  }

  private parseCoordinates(value: string | undefined): Coordinates | null {
    if (!value) return null;
    const values = value.split(/[;,]/);
    if (values.length !== 2 || values.some((part) => part.trim() === '')) return null;
    const parts = values.map((part) => Number(part.trim()));
    if (parts.length !== 2 || !parts.every(Number.isFinite)) return null;
    const [latitude, longitude] = parts;
    if (
      latitude === undefined ||
      longitude === undefined ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return null;
    }
    return [latitude, longitude];
  }
}
