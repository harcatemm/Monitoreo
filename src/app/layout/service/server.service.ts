import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { ConfigService } from './config.service'
import { Server, ElementStatus } from '../model/app.interfaces';

@Injectable({
    providedIn: 'root'
})
export class ServerService {
    private apiUrl$: Promise<string>;

    constructor(private http: HttpClient, private configService: ConfigService) {
        this.apiUrl$ = this.configService.backendUrl;
    }

    getServerList(): Observable<any> {
        return from(this.apiUrl$).pipe(
            switchMap(apiUrl =>
                this.http.get<any>(`${apiUrl}/api/server/ObtenerListaServidores`).pipe(
                    catchError(error => {
                        console.error('❌ Error al obtener el listado de Servidores:', error);
                        return throwError(() => new Error('No se pudieron obtener los servidores.'));
                    })
                )
            )
        );        
    }
    
    saveServerChanges(server: Server): Observable<any> {
        return from(this.apiUrl$).pipe(
            switchMap(apiUrl =>
                this.http.put<any>(`${apiUrl}/api/server/GuardarCambiosServidor`, server).pipe(
                    map(result => {
                        if(result)
                            return result;
                        else
                            throw new Error('No se pudieron guardar los cambios del servidor.');
                    }),
                    catchError(error => {
                        return throwError(() => new Error('No se pudieron guardar los cambios del servidor!!!'));
                    })
                )
            )
        );
    }

    saveNewServer(server: Server): Observable<any> {
        return from(this.apiUrl$).pipe(
            switchMap(apiUrl =>
                this.http.post<any>(`${apiUrl}/api/server/AgregarServidor`, server).pipe(
                    map(result => {
                        console.log('✅ Servidor agregado exitosamente:', result);
                        if(result)
                            return result;
                        else
                            throw new Error('No se pudo agregar el nuevo servidor.');
                    }),
                    catchError(error => {
                        return throwError(() => new Error('No se pudo agregar el nuevo servidor!!!'));
                    })
                )
            )
        );
    }
}