import { Component, ElementRef } from '@angular/core';
import { AppMenu } from './app.menu';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenu],
    template: ` 
    <!-- <div class="card" style="height: 100px; padding: 50px; display: flex; justify-content: center;" >
        <div class="layout-header">
            <app-menu></app-menu>
        </div>
    </div> -->
    <div class="layout-sidebar">
        <app-menu></app-menu>
    </div>
    `
})
export class AppSidebar {
    constructor(public el: ElementRef) {}
}
