import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User, Users, DEVUSER, Roles } from '../model/app.interfaces';
import { ConfigService } from './config.service';
import { SHA256 } from 'crypto-js';
import { catchError, Observable, switchMap, throwError, from } from 'rxjs';

@Injectable({ providedIn: 'root'})

export class AuthService {
    KEY: string = 'auth_token';
    SESSION: string = 'SESSION';      
    private token = signal<string | null>(sessionStorage.getItem(this.KEY));
    user = signal<string | null>(sessionStorage.getItem(this.SESSION));
    backendUrl = signal<Promise<string>>(Promise.resolve(''));

    isLoggedIn = computed(() => { return !!this.token() });
    isAdmin = computed(() => { 
        const json = this.user()
        const currentUser = (json == '' || json == null 
                            ? JSON.parse('{}') 
                            : JSON.parse(json))                       
        return currentUser?.role.includes('Administrador') ?? false 
    });
    
    constructor(private http: HttpClient, private configService: ConfigService) {
        window.addEventListener('storage', () => {
            this.refreshFromStorage();
        });
    }

    onLoginAPI(data: any) : Observable<any> {
        return from(this.backendUrl()).pipe(
                switchMap(url => 
                    this.http.post<{ resp: any }>(url + '/api/user/Login', data)
                        .pipe( 
                            catchError(err => {
                                if(err.status === 400) { 
                                    return throwError(() => new Error(err.error.msg));
                                }
                                else {
                                    return throwError(() => new Error(err.error));
                                }    
                            })
                        )
                )
            );       
    }

    loadAllUser(): Observable<Users> {
        return from(this.backendUrl()).pipe(
                switchMap(url => 
                    this.http.get<Users>(url + '/api/user/ObtenerUsuarios')
                        .pipe( 
                            catchError(err => {
                                if(err.status === 400) { 
                                    return throwError(() => new Error(err.error.msg));
                                }
                                else {
                                    return throwError(() => new Error(err.error));
                                }    
                            })
                        )
                )
            ); 
    }

    saveUser(user: User): Observable<any> {
        return from(this.backendUrl()).pipe(
                switchMap(url => 
                    this.http.post<{ resp: any }>(url + '/api/user/AgregarUsuario', user)
                        .pipe( 
                            catchError(err => {
                                if(err.status === 400) { 
                                    return throwError(() => new Error(err.error.msg));
                                }
                                else {
                                    return throwError(() => new Error(err.error));
                                }    
                            })
                        )
                )
            );
    }

    editUser(user: User): Observable<any> {
        return from(this.backendUrl()).pipe(
                switchMap(url => 
                    this.http.put<{ resp: any }>(url + '/api/user/EditarUsuarioPorId', user)
                        .pipe( 
                            catchError(err => {
                                if(err.status === 400) { 
                                    return throwError(() => new Error(err.error.msg));
                                }
                                else {
                                    return throwError(() => new Error(err.error));
                                }    
                            })
                        )
                )
            );
    }

    setToken(user: User) {
        sessionStorage.setItem(this.KEY, user.token);
        sessionStorage.setItem(this.SESSION, JSON.stringify(user));
        this.token.set(user.token);
        this.user.set(JSON.stringify(user));        
    }   

    onlogout() {
        sessionStorage.removeItem(this.KEY);
        sessionStorage.removeItem(this.SESSION);
        this.token.set(null);
        this.user.set(null);
    }  

    getCurrentUser() {
        const jsonUser = this.user();
        return  (jsonUser === '' || jsonUser === null 
                ? JSON.parse('{}') 
                : JSON.parse(jsonUser))
    }

    getDataFromStorage(): string | null {
        return sessionStorage.getItem(this.KEY);
    }

    refreshFromStorage() {
        const currentData = this.getDataFromStorage();
        if(currentData !== this.token())
            this.token.set(currentData);
    }

    async reateSHA256Hash(message: string): Promise<string> {
        const hash = SHA256(message).toString();
        return hash;        
    }

    isAuthorizedToMonitor(): boolean {
        const user = this.getCurrentUser();
        if(user?.role.includes(Roles.administrador) || user?.role.includes(Roles.monitoreo)) {
            return true;
        }
        return false;
    }

    //esto se activa solo en desarrollo (config.json)
    async devUser(flag: any) {
        if(this.configService.isLoginEnabled() || Boolean(flag)) {
            const devToken = await this.reateSHA256Hash(DEVUSER.name);
            sessionStorage.setItem(this.KEY, devToken);
            sessionStorage.setItem(this.SESSION, JSON.stringify(DEVUSER));
            this.token.set(devToken);
            this.user.set(JSON.stringify(DEVUSER));
        }
    }

}
