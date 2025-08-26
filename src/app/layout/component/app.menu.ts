import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { MenubarModule } from 'primeng/menubar';
import { AuthService } from '../service/auth.service'

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule,AppMenuitem, RouterModule,MenubarModule],
    template: `
            <!-- <p-menubar [model]="model">
            </p-menubar> -->
            <ul class="layout-menu">
        <ng-container *ngFor="let item of model; let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul> 
    `
})
export class AppMenu {
    model: MenuItem[] = [];
    authService = inject(AuthService)

    ngOnInit() {
        this.model = [
            {
                label: 'Inicio',
                items:[ 
                    { 
                        label: 'Inicio', 
                        icon: 'pi pi-fw pi-home', 
                        routerLink: [''] 
                    },
                    ]
            },
            {
                label: 'Menu',
                items: [
                    {
                        visible: this.authService?.isAdmin(),
                        label: 'Aplicación',
                        icon: 'pi pi-th-large',
                        items: [
                            {
                                label: 'Gestionar Aplicaciones',
                                icon: 'pi pi-fw pi-sign-in',
                                routerLink: ['pages/gestion-aplicaciones']
                            },
                            {
                                label: 'Gestionar Servidores',
                                icon: 'pi pi-server',
                                routerLink: ['/pages/server-list']
                            },
                            {
                                label: 'Terminal',
                                icon: 'pi pi-terminal-custom',
                                routerLink: ['/pages/command']
                            }
                        ]                         
                    },
                    {
                        label: 'Tableros',
                        icon: 'pi pi-fw pi-chart-bar',
                        items: [
                            {
                                visible: this.authService?.isAdmin(),
                                label: 'Gestionar Tableros',
                                icon: 'pi pi-fw pi-sign-in',
                                routerLink: ['/pages/tablero-list']
                            },
                            {
                                label: 'Sistema de Tableros',
                                icon: 'pi pi-fw pi-tablet',
                                routerLink: ['/pages/tablero-sistema']
                            }
                        ]                         
                    },
                    {
                        label: 'Monitoreo Inteligente',
                        icon: 'pi pi-chart-line', // Icono de gráfico de monitoreo
                        items: [
                            {
                                label: 'Monitorear Aplicaciones',
                                icon: 'pi pi-desktop', // Icono de pantalla para aplicaciones
                                routerLink: ['/pages/monitoreo']
                            },  
                            {
                                label: 'servidores',
                                icon: 'pi pi-server', // Icono de servidor
                                routerLink: ['/pages/server']
                            },                           
                        ]                         
                    },
                    {
                        visible: this.authService?.isAdmin(),
                        label: 'Usuarios',
                        icon: 'pi pi-fw pi-users',                         
                        items: [
                                {
                                    label: 'Gestionar Usuarios',
                                    icon: 'pi pi-fw pi-user-edit',
                                    routerLink: ['/pages/usuarios'],                                                   
                                },                                
                                {
                                    visible: true, 
                                    label: 'Logout',
                                    icon: 'pi pi-fw pi-sign-out',
                                    command: (() => { this.authService.onlogout(); }),
                                    routerLink: ['/auth/login'],                                     
                                },
                        ]                                                 
                    },
                                        
                ]
            },
        ];
    }
}
