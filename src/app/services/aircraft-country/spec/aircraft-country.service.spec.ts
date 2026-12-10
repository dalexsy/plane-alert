import { TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  AircraftCountryService,
  CountryDetectionResult,
} from '../aircraft-country.service';
import icaoRanges from '../../../assets/data/icao-country-ranges.json';

describe('AircraftCountryService', () => {
  let service: AircraftCountryService;

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AircraftCountryService);
    TestBed.inject(HttpTestingController)
      .expectOne('assets/data/icao-country-ranges.json')
      .flush(icaoRanges);
    flushMicrotasks();
    service.clearCache(); // Clear cache before each test
  }));

  describe('API Country Priority', () => {
    it('should prioritize valid API country code', () => {
      const result = service.getAircraftCountryDetailed(
        'N123AB',
        '123456',
        'US'
      );
      expect(result.countryCode).toBe('US');
      expect(result.confidence).toBe('high');
      expect(result.source).toBe('api');
    });

    it('should reject invalid API country codes', () => {
      const result = service.getAircraftCountryDetailed(
        'G-ABCD',
        '123456',
        'INVALID'
      );
      expect(result.countryCode).toBe('GB'); // Should fall back to registration
      expect(result.source).toBe('registration');
    });
  });

  describe('Military Registration Patterns', () => {
    it('should detect German military aircraft (54+ prefix)', () => {
      const result = service.getAircraftCountryDetailed('54+01', '123456');
      expect(result.countryCode).toBe('DE');
      expect(result.confidence).toBe('high');
      expect(result.source).toBe('military-pattern');
      expect(result.metadata?.militaryPattern).toContain('German military');
    });

    it('should detect Italian military aircraft (MM prefix)', () => {
      const result = service.getAircraftCountryDetailed('MM62017', '123456');
      expect(result.countryCode).toBe('IT');
      expect(result.source).toBe('military-pattern');
    });
  });

  describe('Registration Prefix Lookup', () => {
    it('should correctly identify US aircraft by N prefix', () => {
      const result = service.getAircraftCountryDetailed('N123AB');
      expect(result.countryCode).toBe('US');
      expect(result.confidence).toBe('high');
      expect(result.source).toBe('registration');
      expect(result.metadata?.registrationPrefix).toBe('N');
    });
    it('should correctly identify UK aircraft by G prefix', () => {
      const result = service.getAircraftCountryDetailed('G-ABCD');
      expect(result.countryCode).toBe('GB');
      expect(result.source).toBe('registration');
      expect(result.metadata?.registrationPrefix).toBe('G');
    });

    it('should correctly identify San Marino aircraft by T7 prefix', () => {
      const result = service.getAircraftCountryDetailed('T7-ABC');
      expect(result.countryCode).toBe('SM');
      expect(result.source).toBe('registration');
      expect(result.metadata?.registrationPrefix).toBe('T7');
    });
    it('should handle longest prefix matching correctly', () => {
      // Test that longer prefixes are matched before shorter ones
      const result = service.getAircraftCountryDetailed('VH-ABC');
      expect(result.countryCode).toBe('AU');
      expect(result.metadata?.registrationPrefix).toBe('VH');
    });
  });

  describe('ICAO Hex Lookup', () => {
    it('should correctly identify US aircraft by ICAO hex', () => {
      const result = service.getAircraftCountryDetailed(undefined, 'A12345');
      expect(result.countryCode).toBe('US');
      expect(result.confidence).toBe('high');
      expect(result.source).toBe('icao-hex');
      expect(result.metadata?.icaoAllocation).toBeDefined();
    });

    it('should correctly identify Norwegian aircraft by ICAO hex', () => {
      // Test the problematic hex code that was incorrectly showing as Italian
      const result = service.getAircraftCountryDetailed(undefined, '478123');
      expect(result.countryCode).toBe('NO');
      expect(result.source).toBe('icao-hex');
    });

    it('should correctly identify San Marino aircraft by ICAO hex', () => {
      const result = service.getAircraftCountryDetailed(undefined, '500123');
      expect(result.countryCode).toBe('SM');
      expect(result.source).toBe('icao-hex');
      expect(result.metadata?.icaoAllocation?.countryCode).toBe('SM');
    });

    it('should handle invalid hex formats gracefully', () => {
      const result = service.getAircraftCountryDetailed(undefined, 'invalid');
      expect(result.countryCode).toBe('Unknown');
      expect(result.source).toBe('unknown');
    });

    it('should use caching for ICAO hex lookups', () => {
      // First lookup
      const result1 = service.getAircraftCountryDetailed(undefined, 'A12345');
      expect(result1.countryCode).toBe('US');

      // Check cache stats
      const stats = service.getCacheStats();
      expect(stats.size).toBe(1);
      expect(stats.entries[0].key).toBe('icao:a12345');

      // Second lookup should use cache
      const result2 = service.getAircraftCountryDetailed(undefined, 'A12345');
      expect(result2.countryCode).toBe('US');
    });
  });
});
