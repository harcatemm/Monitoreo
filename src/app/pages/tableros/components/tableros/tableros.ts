import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { DataView } from 'primeng/dataview';
import { DataViewModule } from 'primeng/dataview';
import { PickListModule } from 'primeng/picklist';
import { OrderListModule } from 'primeng/orderlist';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { RatingModule } from 'primeng/rating';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { Router } from '@angular/router';
import { TableroService } from '../../../../layout/service/tablero.service'
import { PBITablero, Tablero, ElementStatus, notifications } from '../../../../layout/model/app.interfaces'


@Component({
    selector: 'app-tablero',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        DataViewModule,
        PickListModule,
        OrderListModule,
        InputTextModule,
        DropdownModule,
        RatingModule,
        ButtonModule,
        ConfirmDialogModule,
        SelectButtonModule,
        TagModule
    ],
    templateUrl: 'tableros.html',
    providers: [MessageService, TableroService, ConfirmationService]
})

export class TableroSistema implements OnInit {

    data = signal<Tablero[]>([]);
    layout: 'list' | 'grid' = 'list';
    options = ['list', 'grid'];

    constructor(private tableroService: TableroService,
        private router: Router,
        private messageService: MessageService) { }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.tableroService.GetTableros().subscribe({
            next: (data) => {
                console.log('Tableros obtenidos:', data);
                this.data.set(data.bi.map((item: PBITablero) => ({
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

    openUrl(url: string): void {
        if (url) {
            window.open(url, '_blank'); // Abre la URL en una nueva pestaña
        }
    }

    getSeverity(tablero: Tablero) {
        switch (tablero.isActive) {
            case 'Activo':
                return 'success';
            case 'Inactivo':
                return 'warn';
            default:
                return 'info';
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

    goBack(): void {
        window.history.back(); // Regresa a la página anterior
    }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail
        });
    }
}