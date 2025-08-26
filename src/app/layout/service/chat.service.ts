import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { ConfigService } from './config.service'
import { IARequest } from '../../layout/model/app.interfaces';



@Injectable({
  providedIn: 'root'
})
export class ChatService {
    private apiUrl$: Promise<string>;

    constructor(private http: HttpClient, private configService: ConfigService) {
        this.apiUrl$ = this.configService.backendUrl;
    }

    /** Obtiene la lista de URLs con su estado */
    async askChat(prompt: IARequest): Promise<Observable<any>> {
        return from(this.apiUrl$).pipe(
            switchMap(url => {
                if (!url) {
                    return throwError(() => new Error('URL vacía o inválida'));
                }
                return this.http.post<{ resp: any }>(`${url}/api/ia/preguntarIA`, prompt, { responseType: 'text' as 'json' });
            }),
            catchError(err => {
                console.error('Error:', err);
                return throwError(() => err);
            })
        );
    }
}
