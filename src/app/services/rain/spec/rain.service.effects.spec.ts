import { TestBed } from '@angular/core/testing';
import { RainService } from '../rain.service';
import { take } from 'rxjs/operators';

describe('RainService effects', () => {
  let service: RainService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RainService);
  });

  afterEach(() => {
    service.dispose();
  });

  it('should handle wind effects correctly', () => {
    const testCases = [
      { windSpeed: 0, windDirection: 0, expectedAngle: 0 },
      { windSpeed: 10, windDirection: 270, expectedAngle: 30 },
      { windSpeed: 10, windDirection: 90, expectedAngle: -30 },
      { windSpeed: 15, windDirection: 270, expectedAngle: 45 },
    ];

    testCases.forEach(({ windSpeed, windDirection, expectedAngle }) => {
      service.updateWeatherConditions('Rain', 'rain', windSpeed, windDirection);

      service
        .getConfiguration()
        .pipe(take(1))
        .subscribe((config) => {
          expect(Math.abs(config.windAngle - expectedAngle)).toBeLessThan(5);
        });
    });
  });

  it('should handle edge cases in weather conditions', () => {
    expect(() => service.updateWeatherConditions(null, null)).not.toThrow();
    expect(() => service.updateWeatherConditions('', '')).not.toThrow();
    expect(() =>
      service.updateWeatherConditions('Rain', 'rain', -1, 400),
    ).not.toThrow();
  });

  it('should create valid rain drops with proper bounds', (done) => {
    service.startRain({ dropCount: 10 });

    service
      .getRainDrops()
      .pipe(take(1))
      .subscribe((drops) => {
        drops.forEach((drop) => {
          expect(drop.x).toBeGreaterThanOrEqual(-10);
          expect(drop.x).toBeLessThanOrEqual(110);
          expect(drop.y).toBeLessThanOrEqual(-5);
          expect(drop.size).toBeGreaterThan(0);
          expect(drop.speed).toBeGreaterThan(0);
          expect(drop.opacity).toBeGreaterThanOrEqual(0);
          expect(drop.opacity).toBeLessThanOrEqual(1);
          expect(drop.delay).toBeGreaterThanOrEqual(0);
          expect(drop.duration).toBeGreaterThan(0);
        });
        done();
      });
  });

  it('should update drop count when configuration changes significantly', () => {
    service.startRain({ dropCount: 100 });
    service.updateConfiguration({ dropCount: 150 });

    service
      .getRainDrops()
      .pipe(take(1))
      .subscribe((drops) => {
        expect(drops.length).toBe(150);
      });
  });

  it('should not regenerate drops for minor configuration changes', () => {
    service.startRain({ dropCount: 100 });
    service.updateConfiguration({ opacity: 0.8 });

    service
      .getRainDrops()
      .pipe(take(1))
      .subscribe((drops) => {
        expect(drops.length).toBe(100);
      });
  });

  it('should handle disposal correctly', () => {
    service.startRain();
    expect(() => service.dispose()).not.toThrow();

    let emissionCount = 0;
    service.getIsRaining().subscribe(() => emissionCount++);
    expect(emissionCount).toBe(0);
  });

  it('should map weather descriptions to correct intensities', () => {
    const intensityTests = [
      { description: 'light intensity drizzle', expected: 0.3 },
      { description: 'light rain', expected: 0.5 },
      { description: 'moderate rain', expected: 0.7 },
      { description: 'heavy intensity rain', expected: 0.9 },
      { description: 'thunderstorm with heavy rain', expected: 1.0 },
    ];

    intensityTests.forEach(({ description, expected }) => {
      const intensity = service.getIntensityForDescription(description);
      expect(intensity).toBeCloseTo(expected, 1);
    });
  });

  it('should handle animation frame cleanup properly', () => {
    spyOn(window, 'cancelAnimationFrame');
    service.startRain();
    service.stopRain();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });
});