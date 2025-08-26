
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { RatingModule } from 'primeng/rating';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { TabViewModule } from 'primeng/tabview';
import { FileUploadModule } from 'primeng/fileupload';
import { FluidModule } from 'primeng/fluid';
import { DatePickerModule } from 'primeng/datepicker';
import { ActivatedRoute } from '@angular/router'; 

import { TableroService } from '../../../../layout/service/tablero.service';
import { PBITablero, Tablero } from '../../../../layout/model/app.interfaces'

@Component({
    selector: 'app-tablero-carga',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        FormsModule,
        ButtonModule,
        RippleModule,
        ToastModule,
        ToolbarModule,
        RatingModule,
        InputTextModule,
        TextareaModule,
        SelectModule,
        RadioButtonModule,
        InputNumberModule,
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule,
        TabViewModule,
        FileUploadModule,
        FluidModule,
        DatePickerModule
    ],
    templateUrl:"tableroCarga.html",
    providers: [MessageService, TableroService, ConfirmationService]
})
export class TableroCarga implements OnInit {

    tablero!: Tablero;
    uploadUrl: string = ''; // URL del backend para cargar imágenes
    safeUrl: SafeResourceUrl | null = null; // URL segura para la vista previa en el iframe
    
    constructor(
        private messageService: MessageService,
        private route: ActivatedRoute,
        private sanitizer: DomSanitizer) { }

    ngOnInit(): void {
         this.route.queryParams.subscribe(params => {
            this.tablero = {
                id: params['id'] ?? '',
                name: params['nombre'] ?? '',
                responsible: params['responsable'] ?? '',
                email: params['email'] ?? '',
                isActive: params['estado'] ?? '',
                description: params['descripcion'] ?? '',
                url: params['url'] ?? ''
            };    
        });
       
        if (this.tablero.url) {
            this.updateSafeUrl(this.tablero.url);  // Actualizamos la URL segura
        }
    }    
    
    goBack(): void {
      window.history.back(); // Regresa a la página anterior
    }   

    updateSafeUrl(url: string): void {
        // Convierte la URL a un formato seguro para el iframe
        this.safeUrl = url
            ? this.sanitizer.bypassSecurityTrustResourceUrl(url)
            : null;
    }
}