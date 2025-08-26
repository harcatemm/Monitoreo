
import { Component, OnInit, signal } from '@angular/core';
import { ConfirmationService, MessageService, SelectItem } from 'primeng/api';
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
import { Router } from '@angular/router'; 

import { TableroService } from '../../../../layout/service/tablero.service';
import { PBITablero, Tablero, ElementStatus, notifications } from '../../../../layout/model/app.interfaces'
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-tablero-crear',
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
    templateUrl: "tableroCrear.html",
    providers: [MessageService, TableroService, ConfirmationService]
})
export class TableroCrear implements OnInit {

    tableros = signal<PBITablero[]>([]);
    tablero!: Tablero;
    tableroN!: PBITablero;
    uploadUrl: string = ''; // URL del backend para cargar imágenes
    safeUrl: SafeResourceUrl | null = null; // URL segura para la vista previa en el iframe
    SelectStatus!: SelectItem[];

    constructor(
        private messageService: MessageService,
        private router: Router,
        private sanitizer: DomSanitizer,
        private tableroService: TableroService
    ) { 
      
        this.SelectStatus = [
            { label: ElementStatus.Activo, value: ElementStatus.Activo },
            { label: ElementStatus.Inactivo, value: ElementStatus.Inactivo }
        ];
    }

    ngOnInit(): void {
        this.tablero = {
            id: '',
            name: '',
            responsible: '',
            email: '',
            isActive: ElementStatus.Activo,
            description: '',
            url: ''
        };        
    }

    onUrlChange(): void {
        // Actualiza la vista previa del iframe al cambiar la URL
        if (this.tablero.url) {
            this.updateSafeUrl(this.tablero.url);
        }
    }

    updateSafeUrl(url: string): void {
        // Convierte la URL a un formato seguro para el iframe
        this.safeUrl = url
            ? this.sanitizer.bypassSecurityTrustResourceUrl(url)
            : null;
    }

    async onSaveAplicacion(): Promise<void> {
        this.setTableroValues();
        if(this.tablero.name !== '' && this.tablero.url !== '') 
            await this.save();
        else {
            this.setNotification({
                severity: notifications.severity.warn,
                summary: 'Nuevo Tablero',
                detail: 'Faltan datos obligatorios!!!',
                life: 5000
            });
        }

    }

    async save() {
        try {
            const resp = await firstValueFrom(await this.tableroService.NewTablero(this.tableroN));
            this.setNotification({
                severity: notifications.severity.success,
                summary: 'Tablero Guardado',
                detail: 'Los datos se guardaron correctamente.',
                life: 5000
            });
            this.router.navigate(['/pages/tablero-list']); // Redirige a la lista de tableros
        } catch (error) {
            this.setNotification({
                severity: notifications.severity.error,
                summary: 'Error al Guardar',
                detail: 'No se pudieron guardar los datos del tablero.',
                life: 5000
            });
        }
    }

    setTableroValues() {
        this.tableroN = {
            id: this.tablero.id,
            name: this.tablero.name,
            responsible: this.tablero.responsible,
            email: this.tablero.email,
            isActive: this.tablero.isActive === ElementStatus.Activo,
            description: this.tablero.description,
            url: this.tablero.url
        };
    }

    onCancel(): void {
        this.router.navigate(['/pages/tablero-list']); // Redirige al usuario si decide cancelar
    }

    goBack(): void {
        window.history.back(); // Regresa a la página anterior
    }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail,
            life: data.life
        });
    }    
}