import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapComponent } from './map/map.component';
import { AntennaSightingsPage } from './pages/antenna-sightings/antenna-sightings.page';
import {
  NotificationService,
  NotificationStatusInfo,
} from './services/notification/notification.service';
import { PwaPushService } from './services/pwa-push/pwa-push.service';

function isSightingsPath(): boolean {
  if (typeof location === 'undefined') return false;
  return location.pathname.replace(/\/+$/, '') === '/sightings';
}

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [CommonModule, MapComponent, AntennaSightingsPage],
})
export class AppComponent implements OnInit {
  title = 'plane-alert';
  readonly sightings = isSightingsPath();

  constructor(
    private notificationService: NotificationService,
    private pwaPush: PwaPushService
  ) {}

  ngOnInit() {
    // Alerts are sent by the server to this installed app; keep its registration current.
    setTimeout(() => this.syncPwaAlerts(), 2000);
    setTimeout(() => this.checkNotificationSupport(), 2000);
  }

  private async syncPwaAlerts(): Promise<void> {
    if (!this.pwaPush.shouldSyncPwaAlerts()) return;
    const promptedKey = 'plane-alert-push-prompted';
    const shouldPrompt =
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default' &&
      !sessionStorage.getItem(promptedKey);
    try {
      const saved = JSON.parse(localStorage.getItem('pushover-config') || '{}');
      const result = await this.pwaPush.subscribePwaAlerts({
        prompt: shouldPrompt,
        radiusKm: saved.radiusKm,
        ignoredTypes: saved.ignoredTypes,
      });
      if (shouldPrompt) sessionStorage.setItem(promptedKey, '1');
      if (result === 'subscribed') {
        this.pwaPush.setPwaAlertsEnabledLocally(true);
      }
    } catch (error) {
      console.warn('Alert registration sync failed:', error);
    }
  }
  private async checkNotificationSupport() {
    try {
      await this.notificationService.evaluateStatus();
    } catch (error) {
      console.warn('Notification status check failed:', error);
    }
  }

  async requestNotificationPermission() {
    const permission = await this.notificationService.requestPermission();
    await this.checkNotificationSupport();

    if (permission === 'granted') {
      setTimeout(() => {
        this.notificationService.showMilitaryPlaneNotification({
          icao: 'TEST123',
          callsign: 'TESTFLIGHT',
          model: 'Test Aircraft',
          operator: 'Test Operator',
          altitude: 10000,
          speed: 500,
          direction: 'NW',
          bearing: 315,
          planeHeading: 90,
          distanceKm: 4.2,
          countryCode: 'US',
          verticalRate: 128,
        });
      }, 1500);
      return;
    }

    if (permission === 'denied') {
      const browser = this.getBrowserLabel();
      alert(
        `Notifications are blocked in ${browser} for planes.dryl.io.\n\n` +
          'Open the site information panel, allow notifications, then tap Enable notifications again.'
      );
    } else if (permission === 'default') {
      alert(
        'Notification prompt was dismissed. Tap Enable notifications again when you are ready to allow alerts.'
      );
    }
  }

  async sendTestNotification() {
    if (Notification.permission === 'granted') {
      this.notificationService.showMilitaryPlaneNotification({
        icao: 'TEST123',
        callsign: 'TESTFLIGHT',
        model: 'Test Aircraft',
        operator: 'Test Operator',
        altitude: 10000,
        speed: 500,
        direction: 'NW',
        bearing: 315,
        planeHeading: 90,
        distanceKm: 4.2,
        countryCode: 'US',
        verticalRate: 128,
      });
      alert('Test notification sent! Check your notifications.');
    } else {
      await this.checkNotificationSupport();
    }
  }

  private getBrowserLabel(): string {
    const ua = navigator.userAgent;
    if (/edg/i.test(ua)) {
      return 'Microsoft Edge';
    }
    if (/chrome|crios|crmo/i.test(ua) && !/edg/i.test(ua)) {
      return 'Google Chrome';
    }
    if (/safari/i.test(ua) && !/chrome|crios|crmo|edg/i.test(ua)) {
      return 'Safari';
    }
    if (/firefox|fxios/i.test(ua)) {
      return 'Firefox';
    }
    return 'your browser';
  }
}
