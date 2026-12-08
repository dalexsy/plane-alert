import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { NotificationService } from './services/notification/notification.service';
import { PwaPushService } from './services/pwa-push/pwa-push.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        {
          provide: NotificationService,
          useValue: { evaluateStatus: () => Promise.resolve() },
        },
        {
          provide: PwaPushService,
          useValue: {
            isPwaAlertsEnabledLocally: () => false,
            subscribePwaAlerts: () => Promise.resolve('skipped'),
          },
        },
      ],
    })
      .overrideComponent(AppComponent, {
        set: { imports: [], template: '' },
      })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'plane-alert'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('plane-alert');
  });

});
