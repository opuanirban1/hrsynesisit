import {Observable} from 'rxjs';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';

export interface ApiServiceInterface {
  getHttpHeaders(): HttpHeaders;

  setHttpHeaders(httpHeaders: HttpHeaders): HttpHeaders;

  get(
    url: any,
    params?: HttpParams,
    httpHeaders?: HttpHeaders,
  ): Observable<any>;

  post(url: string, data: any, httpHeaders?: HttpHeaders): Observable<any>;

  put(url: string, data: any, httpHeaders?: HttpHeaders): Observable<any>;

  delete(url: string, httpHeaders?: HttpHeaders): Observable<any>;

  patch(url: string, data: any, httpHeaders?: HttpHeaders): Observable<any>;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService implements ApiServiceInterface {
  constructor(private httpClient: HttpClient) {
  }

  private httpHeaders: HttpHeaders = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  public getHttpHeaders(): HttpHeaders {
    return this.httpHeaders;
  }

  public setHttpHeaders(httpHeaders: HttpHeaders): HttpHeaders {
    this.httpHeaders = httpHeaders;
    return this.getHttpHeaders();
  }

  public get(
    url: string,
    params?: HttpParams,
    httpHeaders?: HttpHeaders,
  ): Observable<any> {
    const headers = httpHeaders != null ? httpHeaders : this.httpHeaders;
    if (params != null) {
      return this.httpClient.get<any>(url, {
        headers: headers,
        params: params,
      });
    } else {
      return this.httpClient.get<any>(url, {headers: headers});
    }
  }

  public post(
    url: string,
    data: any,
    httpHeaders?: HttpHeaders,
  ): Observable<any> {
    const headers: HttpHeaders =
      httpHeaders != null ? httpHeaders : this.httpHeaders;
    return this.httpClient.post<any>(url, data, {
      headers: headers,
    });
  }

  public put(
    url: string,
    data: any,
    httpHeaders?: HttpHeaders,
  ): Observable<any> {
    const headers = httpHeaders != null ? httpHeaders : this.httpHeaders;
    return this.httpClient.put<any>(url, data, {
      headers: headers,
    });
  }

  public delete(
    url: string,
    httpHeaders?: HttpHeaders,
    params?: HttpParams,
  ): Observable<any> {
    const headers = httpHeaders != null ? httpHeaders : this.httpHeaders;
    if (params != null) {
      return this.httpClient.delete<any>(url, {
        headers: headers,
        params: params,
      });
    } else {
      return this.httpClient.delete<any>(url, {headers: headers});
    }
    // return this.httpClient.delete<any>(url, { headers: headers });
  }

  public patch(
    url: string,
    data: any,
    httpHeaders?: HttpHeaders,
    params?: HttpParams,
  ): Observable<any> {
    const headers = httpHeaders != null ? httpHeaders : this.httpHeaders;
    if (params != null) {
      return this.httpClient.patch<any>(url, data, {
        headers: headers,
        params: params,
      });
    } else {
      return this.httpClient.patch<any>(url, data, {
      headers: headers,
    });
    }
  }
}
