import { 
        Component, 
        Input, 
        OnDestroy, 
        ViewChild, 
        ElementRef, 
        OnInit, 
    } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Terminal } from '@xterm/xterm';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressBar } from 'primeng/progressbar';
import { ReplaySubject, firstValueFrom } from 'rxjs';
import { CommandService } from '../../../../layout/service/cmd.service'
import { ChannelService } from '../../../../layout/service/channel.service'
import {
        sources, 
        TerminalResponse, 
        Command, 
        notifications, 
        cmdAttributes, 
        baseCMD 
    } from '../../../../layout/model/app.interfaces'
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-command',
    imports:[ToastModule, CommonModule, ProgressBar],
    templateUrl: './command.component.html',
    styleUrl: './command.component.scss',
    providers: [MessageService]
})
export class CommandComponent implements OnInit, OnDestroy {

    @ViewChild('terminalContainer', { static: true }) terminalContainer!: ElementRef;
    terminal!: Terminal;
    command!: Command;
    initialPrompt:string = 'Server $ '
    commandBuffer!:string;
    inputStartRow = 0;
    inputStartCol = 0;
    cursorPosition = 0;
    history: string[] = [];
    historyIndex = -1;
    _cmdObject:cmdAttributes = { height: 400, command: '',  source: sources.server, server: sources.null}
    isLoading:boolean=false;
    terminalResponse:TerminalResponse = { isSuccess: false, ip: '', source: sources.command }


    @Input() cmdObjectEvents$!: ReplaySubject<cmdAttributes>;

    constructor(
        private commandService: CommandService,
        private messageService: MessageService,
        private channelService: ChannelService) {

            this.command = { cmd:'' };           
    }
    
    ngOnInit() {
        try {
            this.channelService.eventForChild$.subscribe(async ({ payload, ack }) => {
                if(payload) {
                    this._cmdObject = {
                        height: payload.height,
                        command: payload.command,
                        source: payload.source,
                        server: payload.server
                    };

                    if(!this.terminal)
                        this.setUpTerminal();

                    if(this._cmdObject.command !== undefined && this._cmdObject.command !== '') {
                        await this.setCommandFromDifferentSource();                          
                    }
                    ack();
                }
            });
        } catch(er) {
            if(!this.terminal)
                this.setUpTerminal();
        }
        
        if(!this.terminal)
            this.setUpTerminal();              
    }

    async setCommandFromDifferentSource() {        
        try {     
            this.terminal.write(this._cmdObject.command);
            this.terminal.write('\r\n');
            await this.onTerminal({ cmd: this._cmdObject.command })    
              
        }catch(er) { }        
    } 
 
    setUpTerminal() {
        this.setTerminalAttributes();      

        this.terminal.onKey(({ key, domEvent }) => {
            const cursor = this.terminal.buffer.active;
            const curX = cursor.cursorX;
            const curY = cursor.cursorY;

            switch (domEvent.key) {

                case 'Enter':
                    const cmd = this.commandBuffer;
                    this.command.cmd = cmd.trim();
                    if (!this.clearTerminal(this.command)) {
                        this.terminal.write('\r\n');
                        if (cmd.trim()) {
                            this.onTerminal(this.command);
                        } else {
                            this.resetCommand();
                            this.showPrompt();
                        }
                    }
                    break;

                case 'Backspace':
                    if (this.cursorPosition > 0) {
                        this.commandBuffer =
                            this.commandBuffer.slice(0, this.cursorPosition - 1) +
                            this.commandBuffer.slice(this.cursorPosition);
                        this.cursorPosition--;
                        this.refreshInputLine();
                    }
                    break;

                case 'ArrowLeft':
                    if (this.cursorPosition > 0) {
                        this.terminal.write('\x1b[D');
                        this.cursorPosition--;
                    }
                    break;

                case 'ArrowRight':
                    if (this.cursorPosition < this.commandBuffer.length) {
                        this.terminal.write('\x1b[C');
                        this.cursorPosition++;
                    }
                    break;

                case 'ArrowUp':
                    if (this.historyIndex > 0) {
                        this.historyIndex--;
                        this.commandBuffer = this.history[this.historyIndex];
                        this.cursorPosition = this.commandBuffer.length;
                        this.refreshInputLine();
                    }
                    break;

                case 'ArrowDown':
                    if (this.historyIndex < this.history.length - 1) {
                        this.historyIndex++;
                        this.commandBuffer = this.history[this.historyIndex];
                    } else {
                        this.historyIndex = this.history.length;
                        this.commandBuffer = '';
                    }
                    this.cursorPosition = this.commandBuffer.length;
                    this.refreshInputLine();
                    break;

                default:
                    // Solo procesar caracteres imprimibles
                    if (key.length === 1 && !domEvent.ctrlKey && !domEvent.metaKey) {
                        this.commandBuffer =
                            this.commandBuffer.slice(0, this.cursorPosition) +
                            key +
                            this.commandBuffer.slice(this.cursorPosition);
                        this.cursorPosition++;
                        this.refreshInputLine();
                    }
                    break;
            }

            domEvent.preventDefault();
        });
    }

    setTerminalAttributes() {
        let rows = baseCMD.baserows;
        try {
            rows = ((this._cmdObject.height ?? baseCMD.baseheight) * baseCMD.baserows) / baseCMD.baseheight
        } catch { 
            this._cmdObject.height = baseCMD.baseheight;            
        }
        this.terminal = new Terminal({
            cursorBlink: true,
            theme: { background: '#1e1e1e', foreground: '#ffffff' },
            rows: rows, //tamaño original 24
            cols: 80
        });

        this.terminal.open(this.terminalContainer.nativeElement);
        this.showPrompt();
    }

    clearTerminal(prompt:Command) : boolean     {
        if(prompt.cmd.trim().toLowerCase() === 'cls') {
            this.terminal.clear();
            this.history.push(prompt.cmd);
            this.historyIndex = this.history.length;  
            
            const clear = '\b \b'.repeat(prompt.cmd.length);
            this.terminal.write(clear);
            return true;
        }

        return false;
    }

    showPrompt() {
        this.terminal.write(this.initialPrompt);
        this.commandBuffer = '';
        this.cursorPosition = 0;
        this.inputStartRow = this.terminal.buffer.active.cursorY;
        this.inputStartCol = this.initialPrompt.length;
    }

    resetCommand() {
        this.commandBuffer = '';
        this.cursorPosition = 0;
    }

    refreshInputLine() {
        // Borrar línea actual
        const clear = '\x1b[2K\r'; // ANSI: clear entire line
        this.terminal.write(clear + this.initialPrompt + this.commandBuffer);
        const moveLeft = this.commandBuffer.length - this.cursorPosition;
        if (moveLeft > 0) {
            this.terminal.write(`\x1b[${moveLeft}D`);
        }
    }

    async onTerminal(command: Command) {
        try {
            this.isLoading = true;
            this.history.push(command.cmd);
            this.historyIndex = this.history.length;
            const resp = await firstValueFrom(this.commandService.windowsCommand(command));

            const result = resp.replace(/\n/g, '\r\n');
            this.terminal.write(result);
            this.terminal.write('\r\n');
            this.resetCommand();
            this.showPrompt();
            if(this._cmdObject.source == sources.app)
                this.checkTerminalResult(result, command);
            this.isLoading = false;

        } catch (er) {
            const errorMessage = er instanceof HttpErrorResponse ? `Error: ${er.message}` : 'Error al procesar el comando!!!';
            if (er instanceof HttpErrorResponse) {
                this.setNotification({
                    severity: notifications.severity.warn,
                    summary: '>_ Terminal',
                    detail: 'Error al conectarse con el API!!!'
                });

            } 
            this.terminal.write('\r\n');
            this.terminal.write(`${errorMessage}\r\n`);
            this.terminal.write('\r\n');
            this.resetCommand();
            this.showPrompt();
            if(this._cmdObject.source == sources.app)
                this.checkTerminalResultFailure(command);
            this.isLoading = false;
        }
    }    

    checkTerminalResult(response: string, command: Command) {
        const word = '(100% perdidos)';
        const ip = command.cmd.split(' ')[1];
        if(response.lastIndexOf(word) !== -1) {
            this.terminalResponse = { isSuccess: false, ip: ip, source: sources.command }
            this.channelService.sendFromChild(this.terminalResponse);            
        } else {
            this.terminalResponse = { isSuccess: true, ip: ip, source: sources.command }
            this.channelService.sendFromChild(this.terminalResponse);
        }        
    }

    checkTerminalResultFailure(command: Command) {
        const ip = command.cmd.split(' ')[1];
        this.terminalResponse = { isSuccess: false, ip: ip, source: sources.command }
        this.channelService.sendFromChild(this.terminalResponse);  
    }

    setNotification(data: any) {
        this.messageService.add({
            severity: data.severity,
            summary: data.summary,
            detail: data.detail,
            life: 3000
        });
    }

    ngOnDestroy() {       
    }
}
