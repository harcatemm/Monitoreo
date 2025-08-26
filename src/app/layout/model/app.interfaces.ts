export interface app {
    id: string;
    nombre: string;
    url: string;
    descripcion: string;
}

export interface appDetalle {
    id: string;
    arearesponsable: string;
    personaresponsable: string;
    emailpersonaresponsable: string;
    plataformadedesarrollo: string;
    servidordeapp: string;
    servidordb: string;
    urldiagramaarquitectura: string;
}

export interface appStatus {
    app:{
      id: string;
      nombre: string;
      descripcion: string;
      url: string;
      status: 'OK' | 'Fallida' | 'Detenida';
      codigoError?: string | number;
      descripcionError?: string;
    },
    detalle: {
      id: string;
      arearesponsable?: string;
      personaresponsable?: string;
      emailpersonaresponsable?: string;
      plataformadedesarrollo?: string;
      servidordeapp?: string;
      servidordb?: string;
      urldiagramaarquitectura?: string;
    }  
  }
export interface appInfo {
    app: {
        id: string,
        nombre: string,
        url: string,
        descripcion?: string
    },
    appDetalle: {
        id: string,
        arearesponsable?: string,
        personaresponsable?: string,
        emailpersonaresponsable?: string,
        plataformadedesarrollo?: string,
        servidordeapp: string,
        servidordb: string,
        urldiagramaarquitectura: string
    }
}

export interface IARequest {
    msg: string
}

export interface Command {
    cmd: string
}

export interface cmdAttributes {
    height: number | null, 
    command: string,
    source:  sources,
    server: sources
}

export enum sources  {
    null = '0',
    server = '1',
    app = '2',
    db = '3',
    command = '4' 
}

export interface cmdBase {
    baserows: 24,
    baseheight:400
}

export interface TerminalResponse {
    isSuccess:boolean,
    ip:string,
    source:  sources
}

export interface PBITablero {
    id: string,
    name: string,
    responsible: string,
    email: string,
    isActive: boolean,
    description: string,
    url: string
}

export interface Tablero {
    id: string,
    name: string,
    responsible: string,
    email: string,
    isActive: ElementStatus,
    description: string,
    url: string
}

export enum ElementStatus {
    Activo = 'Activo',
    Inactivo = 'Inactivo'
}

export interface Server {
    id: string,
    name: string,
    ip: string,
    description: string,
    os: string,
    isActive: boolean,
}

export interface ServerDisplay {
    id: string,
    name: string,
    ip: string,
    description: string,
    os: string,
    isActive: ElementStatus,
}

// Constantes
export const appInfoBase: appInfo = {
    app: {
        id: 'app-myapp',
        nombre: 'myapp',
        url: 'http://myapp.com',
        descripcion: 'app-myapp'
    },
    appDetalle: {
        id: 'app-myapp',
        arearesponsable: 'area',
        personaresponsable: 'person',
        emailpersonaresponsable: 'email',
        plataformadedesarrollo: '.NET',
        servidordeapp: '1.1.1.1',
        servidordb: '1.1.1.1',
        urldiagramaarquitectura: 'http://myapp.com/myimage.png'
    }
};

export const appStatusBase: appStatus = {
    app: {
        id: 'app-newapp',
        nombre: 'myapp',
        descripcion: 'myapp...',
        url: 'http://myapp.com',
        status: 'OK',
        codigoError: 'Na',
        descripcionError: 'Na'
    },
    detalle: {
        id: 'app-myapp',
        arearesponsable: 'area',
        personaresponsable: 'person',
        emailpersonaresponsable: 'person@app.com',
        plataformadedesarrollo: '.NET',
        servidordeapp: '1.1.1.1',
        servidordb: '1.1.1.1',
        urldiagramaarquitectura: 'http://myapp.com/myimage.png'
    }    
};

export const EstadosBaseApp = {
    ok: 'OK',
    fallida: 'Fallida',
    detenida: 'Detenida',
    otro: ''
}

export type Estados = 'OK' | 'Fallida' | 'Detenida';

export type Users = 
{
    usuarios: User[];
}

export type User = {
    id: string;
    name: string;
    username: string;
    area: string;
    pass: string;
    role: string;
    token: string;
};

export const Roles = {
    administrador: 'Administrador',
    monitoreo: 'Monitoreo',
    soporte: 'Soporte',
    invitado: 'Invitado',    
}

export const DEVUSER: User = {
    id: '1',
    name: 'Root User', 
    username: 'rootuser@indracompany.com', 
    area: 'TIC',
    pass: '****',
    role: 'Administrador',
    token: ''
}

export const s = {
    info: 'info',
    error: 'danger',
    warn: 'warn',
    success: 'success',
    contrast: 'contrast',
    default: 'secondary'
}

export const t = {
    selected: 'Usuario Seleccionado',
    unselected: 'Usuario Deseleccionado',
    loaded: 'Usuarios Cargados',
    error: 'Error al cargar los usuarios',
    save: 'Usuario guardado',
    saveError: 'Error guardando usuario',
    delete: 'Usuario eliminado exitosamente',
    ia: 'Error al consultar el agente IA',
    iacleanchat: 'Historial del chat'

}
export const notifications = {
    severity: s, 
    summary: t, 
    detail: '' 
}

export const baseCMD: cmdBase = {
    baseheight: 400,
    baserows: 24
}
    

