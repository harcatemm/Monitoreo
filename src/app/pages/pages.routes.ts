import { Routes } from '@angular/router';
import { Crud } from './crud/crud';
import { Empty } from './empty/empty';
import { GestionAplicaciones } from './aplicaciones/gestionaplicaciones';
import { TableroList } from './tableros/components/tableroList/tableroList';
import { TableroCrear } from './tableros/components/tableroCrear/tableroCrear';
import { TableroDetalle } from './tableros/components/tableroEdit/tableroDetalle';
import { TableroCarga } from './tableros/components/tableroPreview/tableroCarga';
import { MonitoreoAplicaciones } from './monitoreo/monitoreoAplicaciones';
import { CommandComponent } from './monitoreo/components/command/command.component'
import { ServersComponent } from './monitoreo/components/servers/servers.component'
import { UsuariosComponent } from './auth/components/usuarios/usuarios.component'
import { TableroSistema } from './tableros/components/tableros/tableros';
import { ServerlistComponent } from './aplicaciones/server/serverlist/serverlist.component'
import { ServerchangesComponent } from './aplicaciones/server/serverchanges/serverchanges.component'
import { Inicio } from './inicio/inicio';
import { Login } from './auth/login';


export default [
    { path: 'crud', component: Crud },
    { path:  'gestion-aplicaciones', component: GestionAplicaciones},    
    { path:  'tablero-list', component: TableroList},
    { path:  'tablero-crear', component: TableroCrear},
    { path:  'tablero-detalle', component: TableroDetalle},
    { path:  'tablero-sistema', component: TableroSistema},
    { path:  'tablero-carga', component: TableroCarga},
    { path:  'monitoreo', component: MonitoreoAplicaciones},
    { path:  'command', component: CommandComponent },
    { path:  'server', component: ServersComponent},
    { path:  'usuarios', component: UsuariosComponent },
    { path:  'server-list', component: ServerlistComponent },
    { path:  'server-changes', component: ServerchangesComponent },
    { path:  'empty', component: Empty },
    { path:  'auth', component: Login },
    { path:  '**', component: Inicio},
    
] as Routes;
