import { Injectable } from '@angular/core';
import { Subject, ReplaySubject, Observable, firstValueFrom } from 'rxjs';
import { Command, notifications, cmdAttributes, baseCMD } from '../../layout/model/app.interfaces'


type Source = 'father' | 'child';
type EventQueueItem = { source: Source; payload: any };
type CanalPayload = { payload: any; ack: () => void };

@Injectable({ providedIn: 'root' })
export class ChannelService {
    private eventos$ = new ReplaySubject<EventQueueItem>(1);
    private outputFather$ = new ReplaySubject<CanalPayload>(1);
    private outputChild$ = new ReplaySubject<CanalPayload>(1);
    private isProcessing = false;
    private queue: EventQueueItem[] = [];

    constructor() {
        this.eventos$.subscribe(evento => {
            this.queue.push(evento);
            this.processQueue();
        });
    }

    sendFromFather(payload: any) {
        this.eventos$.next({ source: 'father', payload });
    }

    sendFromChild(payload: any) {
        this.eventos$.next({ source: 'child', payload });
    }

    get eventForFather$() {
        return this.outputFather$.asObservable();
    }

    get eventForChild$() {
        return this.outputChild$.asObservable();
    }

    private async processQueue() {
        if (this.isProcessing) return;
        this.isProcessing = true;

        while (this.queue.length > 0) {
            const { source, payload } = this.queue.shift()!;
            const response$ = new Subject<void>();
            if (source === 'father') {
                this.outputChild$.next({ payload, ack: () => response$.next() });
            } else {
                this.outputFather$.next({ payload, ack: () => response$.next() });
            }

            // Esperar a que el receptor diga "listo"
            await firstValueFrom(response$);            
        }

        this.isProcessing = false;
    }    
}
