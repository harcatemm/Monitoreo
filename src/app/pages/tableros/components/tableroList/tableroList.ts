
import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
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
import { TableroService } from '../../../../layout/service/tablero.service'
import { PBITablero, Tablero, ElementStatus, notifications } from '../../../../layout/model/app.interfaces'

import { Router } from '@angular/router';
import { Tooltip } from 'primeng/tooltip';

interface Column {
    field: string;
    header: string;
    customExportHeader?: string;
}

interface ExportColumn {
    title: string;
    dataKey: string;
}

@Component({
    selector: 'app-tablero-list',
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
        Tooltip
    ],
    templateUrl:"tableroList.html",
    providers: [MessageService, TableroService, ConfirmationService]
})
export class TableroList implements OnInit {
    tableroDialog: boolean = false;
    tableros = signal<Tablero[]>([]);
    tablero!: Tablero;
    selectedTableros!: Tablero[] | null;
    submitted: boolean = false;
    statuses!: any[];
    @ViewChild('dt') dt!: Table;
    exportColumns!: ExportColumn[];
    cols!: Column[];

    constructor(
        private tableroService: TableroService,
        private router: Router,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) { 
        this.setInitialValues();
    }

    ngOnInit() {
        this.setInitialValues();
        this.cargaData();
    }

    cargaData() {
        this.tableroService.GetTableros().subscribe({
            next: (data) => {
                this.tableros.set(data.bi.map((item: PBITablero) => ({
                    id: item.id,
                    name: item.name,
                    responsible: item.responsible,
                    email: item.email,
                    isActive: item.isActive ? ElementStatus.Activo : ElementStatus.Inactivo,
                    description: item.description,
                    url: item.url
                })));
            },
            error: (err) => {
                console.log('Error al cargar los tableros: ' + err);
                this.setNotification({
                    severity: notifications.severity.warn,
                    summary: 'Tableros PBI',
                    detail: 'No se pudieron cargar los tableros.!!!',
                    life: 3000
                });
            }
        });
    }

    isCreating: boolean = false;

    openNew() {
        this.router.navigate(['pages/tablero-crear']);
    }

    refreshTable() {
        this.cargaData();
    }

    setInitialValues() {
        this.tableros.set([{
            id: '',
            name: '',
            responsible: '',
            email: '',
            isActive: ElementStatus.Activo,
            description: '',
            url: ''
        }]);
    }

    // Método para abrir la página de detalle de la aplicación
    // Método para navegar a la página de detalle
    openDetail(data: Tablero): void {
        if (data) {
            this.router.navigate(['pages/tablero-detalle'], {
                queryParams: {
                    id: data.id,
                    name: data.name,
                    responsible: data.responsible,
                    email: data.email,
                    isActive: data.isActive,
                    description: data.description,
                    url: data.url
                }
            });
        }
    }  

    openUrlIn(data: Tablero) {
        if (data) {
          this.router.navigate(['pages/tablero-carga'], {
                queryParams: {
                    id: data.id,
                    name: data.name,
                    responsible: data.responsible,
                    email: data.email,
                    isActive: data.isActive,
                    description: data.description,
                    url: data.url
                }
          });
        }
    }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}

