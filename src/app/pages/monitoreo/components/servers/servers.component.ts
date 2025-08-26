import { Component, OnInit, Output, EventEmitter } from '@angular/core';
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
import { ToastModule } from 'primeng/toast';
import { Subject, Subscription, ReplaySubject } from 'rxjs';
import { CommandComponent } from '../command/command.component'
import { ConfigService } from '../../../../layout/service/config.service'
import { ServerService } from '../../../../layout/service/server.service'
import { ChannelService } from '../../../../layout/service/channel.service'
import { Server, cmdAttributes, sources, notifications } from '../../../../layout/model/app.interfaces'


@Component({
  selector: 'app-servers',
  imports: [TableModule, 
            TagModule, 
            ToastModule, 
            RatingModule, 
            ButtonModule, 
            CommonModule, 
            CommandComponent, 
            SelectModule,
            IconFieldModule,
            InputIconModule,
            InputTextModule,
            FormsModule],
  templateUrl: './servers.component.html',
  styleUrl: './servers.component.scss',
  providers: [MessageService],
})
export class ServersComponent implements OnInit{
    cmdObject!:cmdAttributes;
    servers!: Server[];
    selectedServer!:Server;
    SelectCommand!: SelectItem[];
    selectedCommand!:SelectItem;
    commandSelections: { [id: string]: string | null } = {};

    cmdObjectEvents$ = new ReplaySubject<cmdAttributes>(1);

    constructor(private serverService: ServerService,
        private messageService: MessageService,
        private configService: ConfigService,
        private channel: ChannelService) {

        this.cmdObject = { height: 250, command: '', source: sources.server, server: sources.null };

        const features = this.configService.featureFlags;
        this.SelectCommand = features.commands.split("|").map((pair: any) => {
            return {
                label: pair.charAt(0).toUpperCase() + pair.slice(1),
                value: pair
            };
        }).filter(Boolean)                
    }

    ngOnInit() {
        this.serverService.getServerList().subscribe({
            next: (data) => {
                this.servers = data.servers;
            },
            error: (error) => {
                this.setNotification({
                    severity: notifications.severity.warn,
                    summary: 'Servidores',
                    detail: 'Error al obtener la lista de servidores!!!'
                });
            }
        });

        this.channel.sendFromFather(this.cmdObject);                
    }

    setCommand(server:Server) {
        this.selectedServer = server;
        this.cmdObject = { 
                            height:250, 
                            command: `${this.commandSelections[server.id]} ${server.ip}`,
                            source: sources.server,
                            server: sources.null
                        };   
        this.channel.sendFromFather(this.cmdObject);         
    }   

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onRowSelect(event:any) { }

    onRowUnselect(event:any) { }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail,
            life: 3000
        });
    }
}