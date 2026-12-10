import { Injectable, Inject, ChangeDetectorRef } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { InputOverlayComponent } from '../../components/input-overlay/input-overlay.component';
import { ResultsOverlayComponent } from '../../components/results-overlay/results-overlay.component';
import { WindowViewOverlayComponent } from '../../components/window-view-overlay/window-view-overlay.component';
import { MapRuntimeService } from '../runtime/map-runtime.service';
import { MapOverlayStateService } from '../runtime/map-overlay-state.service';
import { MapBootstrapSubscriptionsService } from './map-bootstrap-subscriptions.service';
import { MapPlaneOperationsService } from '../runtime/map-plane-operations.service';
import { MapWeatherUiService } from '../ui/map-weather-ui.service';
import { AircraftDbService } from '../aircraft-db/aircraft-db.service';
import { SettingsService } from '../../settings/settings.service';
import { SpecialListService } from '../special-list/special-list.service';
import { LocationContextService } from '../../location-context/location-context.service';
import { GeocodingCacheService } from '../geocoding-cache/geocoding-cache.service';
import { MapInitializerService } from '../map-initializer/map-initializer.service';
import { AirportService } from '../airport/airport.service';
import { WeatherOverlayService } from '../weather-overlay/weather-overlay.service';
import { MapService } from '../runtime/map.service';
import { PlaneDisplayService } from '../plane-display/plane-display.service';
import { PlaneLogService } from '../plane-log/plane-log.service';
import { AstronomicalDisplayService } from '../astronomical-display/astronomical-display.service';
import { MapUpdateService } from '../map-update/map-update.service';
import { UiStateService } from '../ui-state/ui-state.service';
import { ScanService } from '../scan/scan.service';
import { isKioskMode, applyKioskDomPerformance } from '../../utils/kiosk-mode/kiosk-mode.util';
import { unlockAlertAudio } from '../../utils/alert-sound/alert-sound';
import { initializeMapForBootstrap } from '../util/map-bootstrap-init.util';
import {
  applyBootstrapInputOverlayState,
  finalizeBootstrapMarkers,
  prepareBootstrapRuntimeState,
  syncBootstrapLocationAddress,
  wireSpecialListMarkerClasses,
} from '../util/map-bootstrap-post-init.util';

export interface MapHostRefs {
  inputOverlayComponent: InputOverlayComponent;
  resultsOverlayComponent: ResultsOverlayComponent;
  windowViewOverlayComponent?: WindowViewOverlayComponent;
  cdr: ChangeDetectorRef;
}

@Injectable({ providedIn: 'root' })
export class MapBootstrapService {
  constructor(
    @Inject(DOCUMENT) private document: Document,
    private runtime: MapRuntimeService,
    private overlay: MapOverlayStateService,
    private aircraftDb: AircraftDbService,
    private settings: SettingsService,
    private specialListService: SpecialListService,
    private locationContext: LocationContextService,
    private geocodingCache: GeocodingCacheService,
    private mapInitializerService: MapInitializerService,
    private airportService: AirportService,
    private weatherOverlayService: WeatherOverlayService,
    private mapService: MapService,
    private planeDisplayService: PlaneDisplayService,
    private planeLogService: PlaneLogService,
    private astronomicalDisplay: AstronomicalDisplayService,
    private mapUpdate: MapUpdateService,
    private uiState: UiStateService,
    private scanService: ScanService,
    private planeOps: MapPlaneOperationsService,
    private weatherUi: MapWeatherUiService,
    private subscriptions: MapBootstrapSubscriptionsService
  ) {}

  async bootstrap(refs: MapHostRefs): Promise<void> {
    const { inputOverlayComponent, resultsOverlayComponent, windowViewOverlayComponent, cdr } =
      refs;

    this.settings.load();
    if (isKioskMode()) {
      applyKioskDomPerformance(this.document);
      this.document.body.classList.add('kiosk-mode');
      // Product plane motion on (map lerp + window view). Decorative RAF stays
      // gated via kioskDecorativeFxLockedOff(). Ghost onion-skin stays off —
      // extra markers are pure paint tax on software-GL Chromium.
      this.uiState.setAnimationsEnabled(true);
      this.uiState.setShowGhostPosition(false);
      this.planeDisplayService.applyAnimationSetting(true, this.document);
      unlockAlertAudio();
      // Silent unlock only — do NOT play the military alert MP3 on boot.
      // Daytime kiosk restart (08:00/13:00/18:00/21:30) clears a Chromium session and
      // was firing playAlertSound() with zero mil on the list (journal 2026-07-18 13:00).
      try {
        sessionStorage.setItem('plane-alert:kiosk-audio-primed', '1');
      } catch {
        /* private mode */
      }
    }
    this.overlay.clickedAirports = this.settings.getClickedAirports();

    prepareBootstrapRuntimeState({
      runtime: this.runtime,
      resultsSeenPlaneLog: resultsOverlayComponent.seenPlaneLog,
    });
    wireSpecialListMarkerClasses({
      runtime: this.runtime,
      specialListService: this.specialListService,
    });
    window.addEventListener('click', this.runtime.globalTooltipClickHandler);
    applyBootstrapInputOverlayState({
      inputOverlayComponent,
      uiState: this.uiState,
      settings: this.settings,
      planeDisplayService: this.planeDisplayService,
      document: this.document,
    });

    const { startLat, startLon, lat, lon } = await initializeMapForBootstrap({
      runtime: this.runtime,
      settings: this.settings,
      mapInitializerService: this.mapInitializerService,
      planeOps: this.planeOps,
      locationContext: this.locationContext,
      scanService: this.scanService,
      airportService: this.airportService,
      weatherOverlayService: this.weatherOverlayService,
      mapService: this.mapService,
      weatherUi: this.weatherUi,
      geocodingCache: this.geocodingCache,
      overlay: this.overlay,
      uiState: this.uiState,
      inputOverlayComponent,
      cdr,
    });

    syncBootstrapLocationAddress({
      settings: this.settings,
      planeOps: this.planeOps,
      locationContext: this.locationContext,
      startLat,
      startLon,
    });
    finalizeBootstrapMarkers({
      runtime: this.runtime,
      settings: this.settings,
      mapInitializerService: this.mapInitializerService,
      uiState: this.uiState,
      lat,
      lon,
      startLat,
      startLon,
    });

    this.planeLogService.initialize(resultsOverlayComponent, windowViewOverlayComponent);
    this.planeLogService.setOverlayState(this.overlay);
    this.astronomicalDisplay.startAstronomicalUpdates();
    this.mapUpdate.setInitialScanDone(false);
    this.subscriptions.wire(refs, startLat, startLon);
    await this.planeOps.findPlanes(inputOverlayComponent, cdr);
    void this.aircraftDb.load().then(() => this.scanService.forceScan());
  }

  teardown(): void {
    if (this.runtime.svgPatternRetryTimeout) {
      clearTimeout(this.runtime.svgPatternRetryTimeout);
    }
    window.removeEventListener('click', this.runtime.globalTooltipClickHandler);
  }
}
