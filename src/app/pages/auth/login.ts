import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { StyleClassModule } from 'primeng/styleclass';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { AuthService } from '../../layout/service/auth.service';
import { ConfigService } from '../../layout/service/config.service';
import { User, DEVUSER } from '../../layout/model/app.interfaces';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
                ButtonModule, 
                CheckboxModule, 
                InputTextModule, 
                PasswordModule, 
                FormsModule, 
                RouterModule, 
                RippleModule, 
                AppFloatingConfigurator,
                StyleClassModule,
                CommonModule                
            ],
    templateUrl: './login.html'    
})
export class Login {
    usuario: string = '';
    password: string = '';
    checked: boolean = false;    
    isValid: boolean = true;
    token: any;
    login:boolean= false;

    constructor(private router: Router, 
                private auth: AuthService, 
                private config: ConfigService,
                private activatedRoute: ActivatedRoute) { 

    }

    async ngOnInit() {
        this.activatedRoute.queryParams.subscribe(param => {
            this.login = Boolean(param['login']);
            if(this.login){
                this.onQueryparams(this.login)
            }
        })
    }

    async OnSubmit() {

        if(!this.usuario || !this.password) 
            return;

        this.auth.onLoginAPI( {username: this.usuario, pass: this.password} ).subscribe({
            next: (data: User) => {
                if(data.token != null) {
                    this.auth.setToken(data);
                    this.router.navigate(['']);
                }
                else { this.isValid = false; }
            },
            error: (err) => {
                console.error('Login failed => ', err);
                this.isValid = false;
            }
        })
    }   

    onQueryparams(param: boolean) {
        this.auth.devUser(param);
        this.router.navigate(['']);        
    }
}
