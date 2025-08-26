import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { ConfigService } from './config.service'
import { Command } from '../../layout/model/app.interfaces';

@Injectable({
    providedIn: 'root'
})
export class CommandService {
    private apiUrl$: Promise<string>;

    constructor(private http: HttpClient, private configService: ConfigService) {
        this.apiUrl$ = this.configService.backendUrl;
    }

    windowsCommand(cmd: Command): Observable<any> {
        return from(this.apiUrl$).pipe(
            switchMap(url => {
                if (!url) {
                    return throwError(() => new Error('URL vacía o inválida'));
                }
                return this.http.post<{ resp: any }>(`${url}/api/command/SetCommand`, cmd, { responseType: 'text' as 'json' });
            }),
            catchError(err => {
                console.error('Error:', err);
                return throwError(() => err);
            })
        );
    }
}