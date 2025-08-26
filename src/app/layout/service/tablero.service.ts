import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { ConfigService } from './config.service'
import { PBITablero, appStatus, appInfo } from '../../layout/model/app.interfaces';

@Injectable({
    providedIn: 'root'
})
export class TableroService {
    private apiUrl$: Promise<string>;

    constructor(private http: HttpClient, private configService: ConfigService) {
        this.apiUrl$ = this.configService.backendUrl;
    }

    /** Obtiene la lista de Tableros con su estado */
    GetTableros(): Observable<any> {
        return from(this.apiUrl$).pipe(
            switchMap(apiUrl =>
                this.http.get<any>(`${apiUrl}/api/tablero/ObtenerListaTablero`).pipe(
                    catchError(error => {
                        console.error('❌ Error al obtener los estados de las URLs:', error);
                        return throwError(() => new Error('No se pudieron obtener los estados de las URLs.'));
                    })
                )
            )
        );
    }

    async NewTablero(data: PBITablero): Promise<Observable<any>> {
        return from(this.apiUrl$)
            .pipe(
                switchMap(url =>
                    this.http.post<{ resp: any }>(url + '/api/tablero/AgregarTablero', data)
                        .pipe(
                            catchError(err => {
                                console.log('error: ' + err);
                                return throwError(() => err)
                            })
                        )
                )
            )
    }

    async SaveCambiosTablero(data: PBITablero): Promise<Observable<any>> {
        return from(this.apiUrl$)
            .pipe(
                switchMap(url =>
                    this.http.put<{ resp: any }>(url + '/api/tablero/GuardarCambiosTablero', data)
                        .pipe(
                            catchError(err => {
                                console.log('error: ' + err);
                                return throwError(() => err)
                            })
                        )
                )
            )
    }


    getTablerosData(){
        return[
            {
                id: '1',
                nombre: 'POWER BI 1',
                responsable: 'Diego Peñaranda',
                estado: 'Activo',
                descripcion: 'Tablero powerBi numero 1',
                url: 'https://app.powerbi.com/view?r=eyJrIjoiY2ViOTg3ZTQtODViYy00MjMzLWE3ODYtMGY1OTY3ZTJlODQwIiwidCI6IjMyMzAyYTI3LWMzOTEtNDM4My04ZTNlLTEzZGMwMzUyM2Y0OSIsImMiOjR9',
                email: 'caggonzalez@indracompany.com'              
            },
            {
                id: '2',
                nombre: 'POWER BI 2',
                responsable: 'Juanito Cruz',
                estado: 'Inactivo',
                descripcion: 'T',
                url: 'https://app.powerbi.com/reportEmbed?reportId=9a547364-085f-4423-b778-685c5bd02796&autoAuth=true&ctid=7808e005-1489-4374-954b-d3b08f193920',
                email: 'caggonzalez@indracompany.com'                
             },
             {
                id: '3',
                nombre: 'CONCEPTOS DE IA',
                responsable: 'Flauterp',                
                estado: 'Activo',
                descripcion: 'T',
                url: 'https://app.powerbi.com/view?r=eyJrIjoiN2NlNzRhMTUtYWFhZC00MDRmLTg1M2MtY2YzNGU5NmZmNDM1IiwidCI6IjMyMzAyYTI3LWMzOTEtNDM4My04ZTNlLTEzZGMwMzUyM2Y0OSIsImMiOjR9',
                email: 'caggonzalez@indracompany.com'                
             }
        ]
    }

    getTableros11() {
        return Promise.resolve(this.getTablerosData());
    }
}