import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MessageService,
         SelectItem } from 'primeng/api';
import { ProgressSpinnerModule } from 'primeng/progressspinner'; // 🚀 Agregar módulo del spinner
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { Subject, Subscription, ReplaySubject } from 'rxjs';
import { ConfigService } from '../../../../layout/service/config.service'
import { ServerService } from '../../../../layout/service/server.service'
import { ChannelService } from '../../../../layout/service/channel.service'
import { Server, ServerDisplay,  cmdAttributes, sources, notifications } from '../../../../layout/model/app.interfaces'
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-serverlist',
  standalone: true,
  imports: [TableModule, 
            TagModule, 
            ToastModule, 
            RatingModule, 
            ButtonModule, 
            CommonModule, 
            SelectModule,
            IconFieldModule,
            InputIconModule,
            InputTextModule,
            FormsModule,
            ToolbarModule,
            ProgressSpinnerModule
        ],
  templateUrl: './serverlist.component.html',
  styleUrl: './serverlist.component.scss',
  providers: [MessageService],
})
export class ServerlistComponent implements OnInit, AfterViewInit {
    
    isLoading: boolean = true;
    cmdObject!:cmdAttributes;
    servers!: ServerDisplay[];
    selectedServer!:ServerDisplay;
    SelectCommand!: SelectItem[];
    selectedCommand!:SelectItem;
    commandSelections: { [id: string]: string | null } = {};

    cmdObjectEvents$ = new ReplaySubject<cmdAttributes>(1);
    
    constructor(private serverService: ServerService,
        private messageService: MessageService,
        private configService: ConfigService,
        private route: ActivatedRoute,
        private router: Router) 
    { }

    ngOnInit() {        
        this.loadData();                           
    }
    
    ngAfterViewInit() {
        this.resultFromChild();
    }

    resultFromChild() {
        this.route.queryParams.subscribe(params => {
            if (Object.keys(params).length !== 0) {
                if (params['result'].toLowerCase() === 'true') {
                    this.setNotification({
                        severity: notifications.severity.success,
                        summary: `Servidor ${params['servername']}`,
                        detail: 'Información actualizada correctamente!!!'                        
                    });
                }
                else {
                    this.setNotification({
                        severity: notifications.severity.error,
                        summary: `Servidor ${params['servername']}`,
                        detail: 'Error al actualizar el servidor!!!'                        
                    });
                }

                this.router.navigate([], {
                    queryParams: { result: null, servername: null },
                    queryParamsHandling: 'merge',
                    replaceUrl: true
                });
            }
        });
    }    

    loadData() {
        this.isLoading = true; // 🚀 Mostrar spinner mientras se carga
        this.serverService.getServerList().subscribe({
            next: (data) => {
                this.servers = data.servers.map((server: Server) => ({
                    id: server.id,
                    name: server.name,
                    ip: server.ip,
                    description: server.description,
                    os: server.os,
                    isActive: server.isActive ? 'Activo' : 'Inactivo'
                }));
                this.isLoading = false; // 🚀 Ocultar spinner cuando se carga
            },
            error: (error) => {
                this.setNotification({
                    severity: notifications.severity.warn,
                    summary: 'Servidores',
                    detail: 'Error al obtener la lista de servidores!!!'
                });
                this.isLoading = false; // 🚀 Ocultar spinner cuando se carga
            }
        }); 
    }
    
    openDetail(data: ServerDisplay): void {
        if (data) {
            this.router.navigate(['pages/server-changes'], {
                queryParams: {
                    id: data.id,
                    name: data.name,
                    ip: data.ip,
                    os: data.os,
                    description: data.description,
                    isActive: data.isActive
                }
            });
        }
    }  

    reloadData() {
        this.loadData();
    }

    newServer() {
        this.router.navigate(['pages/server-changes']);
    }

    onRowSelect(event:any) { }

    onRowUnselect(event:any) { }

    getSeverity(tablero: ServerDisplay) {
        switch (tablero.isActive) {
            case 'Activo':
                return 'success';
            case 'Inactivo':
                return 'warn';
            default:
                return 'info';
        }
    }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail,
            life: 5000
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
