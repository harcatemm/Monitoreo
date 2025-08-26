import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { AppConfigurator } from './app.configurator';
import { AvatarModule } from 'primeng/avatar';
import { LayoutService } from '../service/layout.service';
import { AvatarComponent } from '../../pages/auth/components/avatar/avatar.component';
import { AuthService} from '../service/auth.service'

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [RouterModule, CommonModule, StyleClassModule,AppConfigurator, AvatarModule, AvatarComponent],
    template: ` <div class="layout-topbar">
        <div class="layout-topbar-logo-container">
        <button class="layout-menu-button layout-topbar-action" (click)="layoutService.onMenuToggle()">
                <i class="pi pi-bars"></i>
            </button>
            <a class="layout-topbar-logo" routerLink="/">
                <svg class="custom-svg" viewBox="0 0 1203 388" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                    fill="currentColor" 
                    fill-rule="evenodd"
                    clip-rule="evenodd"                    
                    d="M624.5 179v100h-62c-36 0-36-10-36-50 0-34 0-50 36-50zm71 159V50h-71v71h-62c-88 0-108 30-108 108 0 74 14 109 109 109zm118-109c0-38 0-50 36-50h22v-58h-22c-88 0-108 14-108 108v109h72zm268-50v100h-62c-36 0-36-10-36-50 0-34 0-50 36-50zm71 159V121h-133c-88 0-108 30-108 108 0 74 14 109 109 109zM175 121l.5 217h71V179h54c36 0 36 12 36 50v109h72V229c0-94-20-108-108-108zm-53.5 0H50v217h71.5z"
                    />
                </svg>
            </a>
        </div>

        <div class="layout-topbar-actions">
            <div class="layout-config-menu">
                
                <div class="relative">
                    <button
                        class="layout-topbar-action layout-topbar-action-highlight"
                        pStyleClass="@next"
                        enterFromClass="hidden"
                        enterActiveClass="animate-scalein"
                        leaveToClass="hidden"
                        leaveActiveClass="animate-fadeout"
                        [hideOnOutsideClick]="true"
                    >
                        <i class="pi pi-cog" style="font-size: 1.5rem"></i>
                    </button>
                    <app-configurator />
                </div>
                <div>
                    <p-avatar   label="{{ initials }}" 
                                styleClass="mr-2 cursor-pointer" 
                                size="large" 
                                shape="circle"
                                pStyleClass="@next"
                                enterFromClass="hidden"
                                enterActiveClass="animate-scalein"
                                leaveToClass="hidden"
                                leaveActiveClass="animate-fadeout"
                                [hideOnOutsideClick]="true" />
                    <app-avatar />
                </div>
            </div>
        </div>
    </div>`
    
})
export class AppTopbar {
    items!: MenuItem[];
    initials: string | undefined = 'AD';

    constructor(public layoutService: LayoutService, private auth: AuthService) {
        if(this.auth.isLoggedIn()) {
            this.initials = this.auth.getCurrentUser()?.name.toUpperCase().slice(0, 2);
        }
    }
}
