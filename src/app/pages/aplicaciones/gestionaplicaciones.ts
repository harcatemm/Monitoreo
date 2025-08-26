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
import { ProgressSpinnerModule } from 'primeng/progressspinner'; // 🚀 Agregar módulo del spinner
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { cloneDeep } from 'lodash';
import { Tooltip } from 'primeng/tooltip';
import { Chip } from 'primeng/chip';

import { AuthService } from '../../layout/service/auth.service';
import { UrlCheckService } from '../../layout/service/url-chek.service';
import { CambiosAppComponent } from './modal/cambios-app/cambios-app.component';
import { appStatusBase, appStatus, EstadosBaseApp, Estados  } from '../../layout/model/app.interfaces';
import { Tag } from 'primeng/tag';

@Component({
    selector: 'gestion-app',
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
        CambiosAppComponent,
        Tooltip,
        Tag,
        Chip
    ],
    templateUrl: "./gestionaplicaciones.html"    
})
export class GestionAplicaciones implements OnInit {
    
    
    isLoading: boolean = true; // 🚀 Nueva variable para controlar la carga
    mostrarTabla: boolean = false;
    isLoadingSugerencia: boolean = false; // Nueva variable de loading para sugerencias
    mostrarAlerta: boolean = false;
    mensajeAlerta: string = '';
    nombreAplicacion: string = ''; 
    mostrarModalInfo = false;
    mostrarModalError = false;
    datosDetalle: any;
    htmlContenttest!: SafeHtml;
    mostrarEditarAppModal = false;
    datosApp!: appStatus;
    datosAppClone!: appStatus;
    
    urlDataCloneDeep: appStatus[] = [];
    urlDataOriginal: appStatus[] = [];
    estadoApp: boolean = false;
    conteo!: Record<string, number>;
    estado = EstadosBaseApp;
    auth!: AuthService;
     

    constructor(
                private urlCheckService: UrlCheckService, 
                private sanitizer: DomSanitizer,
                private authService: AuthService) { 
        this.auth = this.authService;
    }

    ngOnInit(): void {        
        this.cargarUrlDatos();        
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

    //Abre el modal y envia el objeto al componente Cambios-app
    EditarAppInfo(result: appStatus) {
        //debugger;       
        this.datosApp = result;
        this.nombreAplicacion = this.datosApp.app.nombre;
        this.mostrarEditarAppModal = true;
        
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

    eventCerrarModalDesdeGuardarCambios(event: { ModalGuardarCambios: boolean, guardarCambiosEvento: boolean }) {
        this.mostrarEditarAppModal = event.ModalGuardarCambios;
        if(!event.guardarCambiosEvento) {
            this.urlDataCloneDeep = this.urlDataOriginal; 
        }
        else {
            this.cargarUrlDatos();
        }        
    }

    RefrescarDatos() {
        this.cargarUrlDatos();
    }

    crearNuevaApp() {
        this.datosApp = appStatusBase;
        this.nombreAplicacion = this.datosApp.app.nombre;
        this.mostrarEditarAppModal = true;
    }


    EstiloFila(result: appStatus) {
        return { 'status-detenido': result.app.status === EstadosBaseApp.detenida }
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
