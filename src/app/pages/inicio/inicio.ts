import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { OnDestroy, Component, ElementRef, ViewChild, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { IftaLabelModule } from 'primeng/iftalabel';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { IARequest } from '../../layout/model/app.interfaces';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { notifications, User, DEVUSER } from '../../../app/layout/model/app.interfaces';
import { AuthService } from '../../layout/service/auth.service'
import { ChatService } from '../../layout/service/chat.service';


interface Entry {
    msg: string | SafeHtml;
    type: string;
    isUser: boolean;
}

@Component({
    selector: 'app-inicio',
    standalone: true,
    imports: [
        CommonModule,
        CardModule,
        ButtonModule,
        FormsModule,
        TextareaModule,        
        IftaLabelModule,
        ToastModule      
    ],
    templateUrl: './inicio.html',
    providers: [MessageService]
    
})
export class Inicio implements AfterViewChecked, OnDestroy   {
    isLoading: boolean = true; // 🚀 Nueva variable para controlar la carga
    initialState:boolean = true;
    resultChat!: SafeHtml;
    prompt:string = "";
    objectIA!:IARequest;
    chatEntry!:Entry;
    chats:Array<Entry>= [];
    scrollHeight:number = 0;
    isEvent:boolean=false;
    scrollControl:Array<number> = []
    objectUser: User | null;
    isDevMode: boolean = false;
    placeholder:string = "";


    @ViewChild('chatContainer', { static: false }) chatContainer!: ElementRef;
     private observer!: MutationObserver;

    constructor(private auth: AuthService, 
                private sanitizer: DomSanitizer,
                private chatService: ChatService,
                private messageService: MessageService) {
                    this.objectIA = { msg:'' }
                    this.chatEntry = { msg:'', type: '', isUser:true}
                    this.objectUser = auth.getCurrentUser();
                    if(this.objectUser?.name === DEVUSER.name) {
                        this.isDevMode = true;
                        this.placeholder = `Hola, Pregúntale a la IA...`;
                    }
                    else
                        this.placeholder = `Hola, ${this.objectUser?.name}. Pregúntale a la IA...`;
                    
                }

    ngAfterViewChecked(): void {
        if(this.isEvent){
            this.observer = new MutationObserver(() => {
                const t = this.scrollControl[this.scrollControl.length - 1];                
                this.chatContainer.nativeElement.scrollTop = t;                
            });

            this.observer.observe(this.chatContainer.nativeElement, {
                childList: true,
                subtree: true,
                attributes: true
            });
        }
    }    

    askIA() {
        if(this.prompt != ""){
            if(this.prompt.includes('/clear')) {
                this.cleanChat();
                return;
            }

            const cleanPrompt = this.promptCleanUp();
            this.initialState = false;
            this.objectIA.msg = this.prompt;
            this.chats = [...this.chats, { msg: cleanPrompt, type: 'user', isUser:true }];
            this.isEvent = true;
            this.chatIA();  
            try{
                const el = this.chatContainer.nativeElement;
                this.scrollHeight = el.scrollHeight;
                this.scrollControl.push(this.scrollHeight);                
            }        
            catch(e){
                this.scrollControl.push(0);
            }
        }
        else {
            this.setNotification({
                severity: notifications.severity.info, 
                summary: notifications.summary.ia, 
                detail: 'Digita tu prompt!!!' 
            });
        }        
    }

    promptCleanUp() {
        const iaCommands = ['/app', '/info', '/help', '/clear'];
        let cleanPrompt = this.prompt;
        iaCommands.forEach(command => {
            if (cleanPrompt.includes(command)) {
                cleanPrompt = cleanPrompt.replace(command, '').trim();
            }
        });  
        return cleanPrompt;      
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); // evita salto de línea
            if(this.prompt.trim().includes('/clear')) {
                this.cleanChat();
                return;
            }
            else
                this.askIA();
        }
    }

    async chatIA() {
        this.isLoading = true; // 🟡 Inicia cargando
        (await this.chatService.askChat(this.objectIA)).subscribe({    
            next: (results: any) => {
                this.resultChat = this.sanitizer.bypassSecurityTrustHtml(results);
                this.chats = [...this.chats, { msg: this.resultChat, type: 'ia', isUser:false }];
                this.prompt = "";

                this.isLoading = false; // ✅ Desactiva el loader cuando termina 
                this.isEvent = false;                
            },
            error: (error) => {
                //console.error('❌ Error :', error);
                this.isLoading = false; // ❌ Desactiva el loader incluso si hay error                
                this.isEvent = false;
                this.setNotification({
                    severity: notifications.severity.warn, 
                    summary: notifications.summary.ia, 
                    detail: 'No es posible procesar tu prompt!!!' 
                });
            }
        });
    }    

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail
        });
    }
    
    cleanChat() {
        try {
            //const linea = this.prompt;
            if (this.chats.length > 0) {
                this.chatContainer.nativeElement.scrollTop = 0;
                this.chats = [];
                this.prompt = "";

                this.setNotification({
                    severity: notifications.severity.info,
                    summary: notifications.summary.iacleanchat,
                    detail: 'Se ha eliminado el historial del chat!!!'
                });
            }
        }
        catch {
            this.setNotification({
                severity: notifications.severity.warn,
                summary: notifications.summary.iacleanchat,
                detail: 'No es posible eliminar el historial del chat!!!'
            });

        }
    }

    ngOnDestroy(): void {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}