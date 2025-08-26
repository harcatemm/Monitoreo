import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Fluid } from 'primeng/fluid';
import { MessageService, SelectItem } from 'primeng/api';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { ActivatedRoute, Router } from '@angular/router';
import { ServerService } from '../../../../layout/service/server.service';
import { Server, ServerDisplay, ElementStatus, notifications } from '../../../../layout/model/app.interfaces'
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-serverchanges',
  imports: [
        ButtonModule, 
        Fluid, 
        TextareaModule, 
        InputTextModule, 
        SelectModule, 
        FormsModule,
        ToolbarModule, 
        CommonModule,
        ToastModule
    ],
  templateUrl: './serverchanges.component.html',
  styleUrl: './serverchanges.component.scss',
  providers: [MessageService],
})

export class ServerchangesComponent implements OnInit {
    SelectStatus!: SelectItem[];
    server!:ServerDisplay;
    serverChanges!: Server;
    isNewServer: boolean = false;
    currentServerName!: string;
    
    constructor(private router: Router,
                private route: ActivatedRoute,
                private serverService: ServerService,
                private messageService: MessageService
    ) { 
        this.SelectStatus = [
            { label: ElementStatus.Activo, value: ElementStatus.Activo },
            { label: ElementStatus.Inactivo, value: ElementStatus.Inactivo }
        ];
    }

    ngOnInit(): void {
        this.SelectStatus = [
            { label: ElementStatus.Activo, value: ElementStatus.Activo },
            { label: ElementStatus.Inactivo, value: ElementStatus.Inactivo }
        ];

        this.route.queryParams.subscribe(params => {
            this.isNewServer = Object.keys(params).length === 0;
            this.currentServerName = params['name'] ?? '';
            this.server = {
                id: params['id'] ?? '',                
                name: params['name'] ?? '',
                ip: params['ip'] ?? '',
                isActive: params['isActive'] ?? '',
                description: params['description'] ?? '',
                os: params['os'] ?? ''
            };            
        });
    }

    goBack(): void {
        window.history.back(); // Regresa a la página anterior
    }

    async onSaveAplicacion() {
        this.setObject();
        if(this.isNewServer) {
            if(this.server.name !== '' && this.server.ip !== '') {
                await this.saveNewServer();
            }
            else {
                this.setNotification({
                    severity: notifications.severity.warn,
                    summary: 'Nuevo Servidor',
                    detail: 'El nombre y la IP del servidor son obligatorios!!!'                        
                });
            }
        }
        else 
            await this.saveEditedServer();
    }

    async saveNewServer() {
        try{
            const resp = await firstValueFrom(this.serverService.saveNewServer(this.serverChanges));
            this.SetResultToFather(resp);            
        }
        catch (error) {
            this.SetResultToFather(false);
        }
    }

    async saveEditedServer() {
        try{
            const resp = await firstValueFrom(this.serverService.saveServerChanges(this.serverChanges));
            this.SetResultToFather(resp);            
        }
        catch (error) {
            this.SetResultToFather(false);
        }        
    }

    SetResultToFather(response: any) {
        this.router.navigate(['pages/server-list'], {
            queryParams: {
                result: response,
                servername: this.server.name.toUpperCase()
            }
        });
    }

    setObject() {
        this.serverChanges = {
            id: this.server.id,
            name: this.server.name.toUpperCase(),
            ip: this.server.ip,
            description: this.server.description,
            os: this.server.os,
            isActive: this.server.isActive === ElementStatus.Activo
        };
    }

    onCancel() {
        this.router.navigate(['/pages/server-list']);
    }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail,
            life: 5000
        });
    }
}
