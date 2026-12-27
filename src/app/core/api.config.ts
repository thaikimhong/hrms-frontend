import { InjectionToken } from '@angular/core';
import { environment } from '../../environments/environment';

/** Base URL of the HRMS API. Inject this instead of hard-coding URLs in services. */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl,
});
