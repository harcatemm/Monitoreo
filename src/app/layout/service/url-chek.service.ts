import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { ConfigService } from './config.service'
import { appStatus, appInfo  } from '../../layout/model/app.interfaces';



@Injectable({
  providedIn: 'root'
})
export class UrlCheckService {
  private apiUrl$: Promise<string>;

  constructor(private http: HttpClient, private configService: ConfigService) {
    this.apiUrl$ = this.configService.backendUrl;
  }

  /** Obtiene la lista de URLs con su estado */
  checkUrls(): Observable<appStatus[]> {
    return from(this.apiUrl$).pipe(
      switchMap(apiUrl => 
        this.http.get<appStatus[]>(`${apiUrl}/api/proxy/ObtenerAplicacionesDetalle`).pipe(
          catchError(error => {
            console.error('❌ Error al obtener los estados de las URLs:', error);
            return throwError(() => new Error('No se pudieron obtener los estados de las URLs.'));
          })
        )
      )
    );
  }

  GuardarCambiosApp(data: appInfo): Observable<any> {
    return from(this.apiUrl$)
            .pipe(
              switchMap(url => 
                this.http.post<{ resp: any }>(url + '/api/proxy/GuardarCambiosApp', data)
                        .pipe(
                            catchError(err => {
                              console.log('error: ' + err);
                              return throwError(() => err)
                            })
                        )
              )
            )
  }

  analizarError(nombre: string, url: string, codigoError: string | number, descripcionError: string): Observable<string> {
    return from(this.apiUrl$).pipe(
      switchMap(apiUrl => 
        this.http.post<{ respuesta: string }>(`${apiUrl}/api/together/analizarError`, { 
          nombreApp: nombre, 
          url, 
          codigoError: codigoError.toString(),
          descripcionError 
        }).pipe(
          map(response => response.respuesta), // 🔹 Extraemos la propiedad 'respuesta'
          catchError(error => {
            console.error(`❌ Error al analizar el error de ${nombre}:`, error);
            return throwError(() => new Error('No se pudo obtener la sugerencia.'));
          })
        )
      )
    );
  }
  
}
