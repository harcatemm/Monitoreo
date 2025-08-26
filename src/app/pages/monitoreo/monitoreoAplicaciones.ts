import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Table, TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea'; 
import { FormsModule } from '@angular/forms';
import { ToolbarModule } from 'primeng/toolbar';
import { CommandComponent } from '../monitoreo/components/command/command.component'
import { ProgressSpinnerModule } from 'primeng/progressspinner'; // 🚀 Agregar módulo del spinner
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { cloneDeep } from 'lodash';
import { Tooltip } from 'primeng/tooltip';
import { Chip } from 'primeng/chip';
import { DividerModule } from 'primeng/divider';
import { Subscription, ReplaySubject, delay } from 'rxjs';

import { AuthService } from '../../layout/service/auth.service';
import { UrlCheckService } from '../../layout/service/url-chek.service';
import { ChannelService } from '../../layout/service/channel.service';
import { cmdAttributes, appStatus, EstadosBaseApp, Estados, sources  } from '../../layout/model/app.interfaces';
import { Tag } from 'primeng/tag';

@Component({
    selector: 'app-url-list',
    standalone: true,
    imports: [
        CommonModule, 
        TableModule, 
        DialogModule, 
        ButtonModule,
        InputIconModule,
        IconFieldModule,
        InputTextModule,
        ToolbarModule,
        ProgressSpinnerModule, // 🚀 Importar el spinner
        TextareaModule,
        FormsModule,        
        Tooltip,
        Tag,
        Chip,
        CommandComponent,
        DividerModule
    ],
    templateUrl: "./monitoreoAplicaciones.html"    
})
export class MonitoreoAplicaciones implements OnInit {

    
    isLoading: boolean = true; // 🚀 Nueva variable para controlar la carga
    mostrarTabla: boolean = false;
    isLoadingSugerencia: boolean = false; // Nueva variable de loading para sugerencias
    mostrarAlerta: boolean = false;
    mensajeAlerta: string = '';
    nombreAplicacion: string = ''; 
    mostrarModalInfo = false;
    mostrarModalError = false;
    mostrarTerminal = false;
    datosDetalle: any;
    htmlContenttest!: SafeHtml;
    datosApp!: appStatus;
    
    urlDataCloneDeep: appStatus[] = [];
    urlDataOriginal: appStatus[] = [];
    estadoApp: boolean = false;
    conteo!: Record<string, number>;
    estado = EstadosBaseApp;
    auth!: AuthService;
    
    cmdObject!:cmdAttributes;
    _cmdObject:cmdAttributes = { height: 200, command: '',  source: sources.app, server: sources.null}
    commandResult: { [id: string]: { chipClass: string, iconClass: string, isLoading: boolean }} = {};
    

    constructor(
                private urlCheckService: UrlCheckService, 
                private sanitizer: DomSanitizer,
                private authService: AuthService,
                private channel: ChannelService) { 
        
        this.cmdObject = { height: 250, command: '', source: sources.app, server: sources.null };
        this.auth = this.authService;
    }

    ngOnInit(): void {        
        this.cargarUrlDatos(); 

        try {
            this.channel.eventForFather$.subscribe( async ({ payload, ack }) => {
                if(payload) {
                    if(payload.source == sources.command)
                        await this.setappDiagnosticoResult(payload);
                    ack(); // confirmamos al service que recibimos
                }  
            });
        } catch(er) { }           
    }

    cargarUrlDatos() {
        this.isLoading = true; // 🟡 Inicia cargando
        this.urlCheckService.checkUrls().subscribe({    
            next: (results: any) => {
            if(Array.isArray(results)){
                this.urlDataOriginal = results;
                this.clonarDatosBase();
                this.conteoPorStatus();
            }
                this.isLoading = false; // ✅ Desactiva el loader cuando termina
                this.mostrarTabla = true;
            },
            error: (error) => {
                console.error('❌ Error al obtener las URLs:', error);
                alert('Error al obtener las URLs. Verifica la conexión con el backend.');
                this.isLoading = false; // ❌ Desactiva el loader incluso si hay error
                this.mostrarTabla = true;
            }
        });
    }

    clonarDatosBase(): void {
        this.urlDataCloneDeep = cloneDeep(this.urlDataOriginal);
    }
    
    conteoPorStatus() {        
        this.conteo = this.urlDataCloneDeep.reduce((acc: Record<string, number>, items) => {
            const item = items.app.status as Estados;
            acc[item] = (acc[item] || 0) + 1;
            return acc;
        }, {});        
    }

    verAppInfo(result: appStatus){
        this.nombreAplicacion = result.app.nombre;
        this.mostrarModalInfo = true; 
        this.datosDetalle = result;     
        this.estadoApp = result.app.status === 'Detenida' ? true : false
    }

    verAppError(result: appStatus) {
        this.mostrarModalError = true;
        this.nombreAplicacion = result.app.nombre;
        this.datosDetalle = result;         
    }

    obtenerSugerencias(result: appStatus) {
        
        if (!result.app.codigoError || !result.app.descripcionError) {
            alert(`⚠️ No hay información suficiente para analizar el error en ${result.app.nombre}`);
            return;
        }
        this.isLoadingSugerencia = true;
        this.mostrarTabla = false;
        this.urlCheckService.analizarError(result.app.nombre, 
                                           result.app.url, 
                                           result.app.codigoError, 
                                           result.app.descripcionError)
            .subscribe({
                next: (respuesta: string) => {
                    this.mensajeAlerta = respuesta
                    .replace(/(\d+)\.\s\*\*/g, '') // Agrega un solo salto antes de los números de la lista
                    .replace(/\*\*(.*?)\*\*/g, ''); // Convierte negritas
                    //.replace(/(Opciones para [^\n]+)/g, (match) => `<br><br><b>${match.toUpperCase()}</b>`); // Convierte títulos a mayúsculas y agrega un solo salto
                    this.htmlContenttest = this.sanitizer.bypassSecurityTrustHtml(this.mensajeAlerta);
                    this.nombreAplicacion = result.app.nombre;
                    this.isLoadingSugerencia = false;
                    this.mostrarTabla = true;
                    this.mostrarAlerta = true;                   
                    
                },
                error: () => {
                    alert(`❌ Error al obtener sugerencias para ${result.app.nombre}`);
                    this.isLoadingSugerencia = false;

                }
            });
    }  

    cerrarAlerta() {
        this.mostrarAlerta = false;
        this.mensajeAlerta = '';         
    }

    cerrarModalInfo(){
        this.mostrarModalInfo = false;
    }
    
    cerrarModalError() {
        this.mostrarModalError = false;
    }    

    RefrescarDatos() {
        this.cargarUrlDatos();
    }

    EstiloFila(result: appStatus) {
        return { 'status-detenido': result.app.status === EstadosBaseApp.detenida }
    }

    appDiagnostico(table: Table, result: appStatus) {
        this.mostrarTerminal = true;
        const serverapp = result.detalle.servidordeapp ?? Math.random().toString();
        const serverdb = result.detalle.servidordb ?? Math.random().toString();
        
        this.commandResult = {
            [serverapp]: { chipClass:Math.random().toString() , iconClass: '', isLoading: true },
            [serverdb]: { chipClass:Math.random().toString() , iconClass: '', isLoading: true }
        };        
        this.setCommando(result);
        table.filterGlobal(result.app.nombre, 'contains');
        this.nombreAplicacion = result.app.nombre;
        this.datosDetalle = result; 
    }

    async setCommando(result: appStatus) {
        const commands = [
            { height: 250, command: `ping ${result.detalle.servidordeapp}`, source: sources.app, server: sources.app },
            { height: 250, command: `ping ${result.detalle.servidordb}`, source: sources.app, server: sources.db }
        ];

        for(const command of commands) {
            this.channel.sendFromFather(command);
            await this.waitingProcessFromChild();
        }       
    }

    private waitingProcessFromChild(): Promise<void> {
        return new Promise(resolve => {
            const sub = this.channel.eventForFather$.subscribe(({ ack }) => {
                ack(); // confirmamos al service que recibimos
                //sub.unsubscribe();
                resolve();
            });
        });
    }

    async setappDiagnosticoResult(result:any) {
        this.commandResult[result.ip] = {
            chipClass: (result.isSuccess) ? 'text-primary-contrast bgOk' : 'text-primary-contrast bgDetenida',
            iconClass: (result.isSuccess) ? 'pi pi-check' : 'pi pi-times',
            isLoading: false
        };        
    }

    async commandPing(ip: string, source: string) {
        let sourceFromClient = source as sources;
        this.commandResult[ip] = { chipClass:Math.random().toString() , iconClass: '', isLoading: true};
        this._cmdObject = { height: 250, command: `ping ${ip}`, source: sources.app, server: sourceFromClient };
        this.channel.sendFromFather(this._cmdObject);
        await this.waitingProcessFromChild();        
    }

    closeTerminal(table: Table) {
        this.mostrarTerminal = false;
        table.clear();
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
