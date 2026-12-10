import { TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { AircraftCountryService } from '../aircraft-country.service';
import icaoRanges from '../../../assets/data/icao-country-ranges.json';

describe('AircraftCountryService extended', () => {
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
    service.clearCache();
  }));

  describe('Priority System', () => {
    it('should prioritize API > Military > Registration > ICAO hex', () => {
      const apiResult = service.getAircraftCountryDetailed(
        '54+01',
        'A12345',
        'FR',
      );
      expect(apiResult.countryCode).toBe('FR');
      expect(apiResult.source).toBe('api');

      const militaryResult = service.getAircraftCountryDetailed(
        '54+01',
        'A12345',
      );
      expect(militaryResult.countryCode).toBe('DE');
      expect(militaryResult.source).toBe('military-pattern');

      const regResult = service.getAircraftCountryDetailed('G-ABCD', 'A12345');
      expect(regResult.countryCode).toBe('GB');
      expect(regResult.source).toBe('registration');

      const icaoResult = service.getAircraftCountryDetailed(
        undefined,
        'A12345',
      );
      expect(icaoResult.countryCode).toBe('US');
      expect(icaoResult.source).toBe('icao-hex');
    });
  });

  describe('Comprehensive Aircraft Info', () => {
    it('should provide detailed diagnostics information', () => {
      const info = service.getAircraftInfo('G-ABCD', 'A12345', 'US');

      expect(info.countryCode).toBe('US');
      expect(info.source).toBe('api');
      expect(info.diagnostics.hasRegistration).toBe(true);
      expect(info.diagnostics.hasIcaoHex).toBe(true);
      expect(info.diagnostics.hasApiCountry).toBe(true);
      expect(info.diagnostics.registrationPrefixes).toContain('N');
      expect(info.diagnostics.icaoAllocations.length).toBeGreaterThan(0);
    });
  });

  describe('Legacy Compatibility', () => {
    it('should maintain backward compatibility with getAircraftCountry', () => {
      const legacyResult = service.getAircraftCountry('N123AB', '123456', 'US');
      const newResult = service.getAircraftCountryDetailed(
        'N123AB',
        '123456',
        'US',
      );

      expect(legacyResult).toBe(newResult.countryCode);
      expect(legacyResult).toBe('US');
    });
  });

  describe('Utility Methods', () => {
    it('should return registration prefixes for a country', () => {
      const usPrefixes = service.getRegistrationPrefixesForCountry('US');
      expect(usPrefixes).toContain('N');
    });

    it('should validate known countries', () => {
      expect(service.isKnownCountry('US')).toBe(true);
      expect(service.isKnownCountry('INVALID')).toBe(false);
    });

    it('should manage cache properly', () => {
      service.getAircraftCountryDetailed(undefined, 'A12345');
      service.getAircraftCountryDetailed(undefined, '4c1234');

      expect(service.getCacheStats().size).toBe(2);

      service.clearCache();
      expect(service.getCacheStats().size).toBe(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle undefined inputs gracefully', () => {
      const result = service.getAircraftCountryDetailed();
      expect(result.countryCode).toBe('Unknown');
      expect(result.source).toBe('unknown');
    });

    it('should handle empty string inputs gracefully', () => {
      const result = service.getAircraftCountryDetailed('', '');
      expect(result.countryCode).toBe('Unknown');
      expect(result.source).toBe('unknown');
    });
  });

  describe('Legacy getAircraftCountry method tests', () => {
    it('should prioritize API country when valid', () => {
      const result = service.getAircraftCountry('N123AB', '47B1DC', 'NO');
      expect(result).toBe('NO');
    });

    it('should fall back to registration prefix when API country invalid', () => {
      const result = service.getAircraftCountry('N123AB', '47B1DC', 'invalid');
      expect(result).toBe('US');
    });

    it('should return KZ for UNKNOWN registration (UN prefix)', () => {
      const result = service.getAircraftCountry('UNKNOWN', '47B1DC', '');
      expect(result).toBe('KZ');
    });

    it('should handle Norwegian aircraft correctly', () => {
      const result = service.getAircraftCountry('LN-ABC', '47B1DC', '');
      expect(result).toBe('NO');
    });

    it('should handle ICAO hex ranges for major countries', () => {
      expect(service.getAircraftCountry('', '480123', '')).toBe('NL');
      expect(service.getAircraftCountry('', 'A12345', '')).toBe('US');
      expect(service.getAircraftCountry('', 'FFFFFF', '')).toBe('Unknown');
    });
  });
});