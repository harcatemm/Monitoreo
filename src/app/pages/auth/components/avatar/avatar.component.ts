import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Chip } from 'primeng/chip';
import { SplitterModule } from 'primeng/splitter';
import { FieldsetModule } from 'primeng/fieldset';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../../layout/service/auth.service'
import { User, DEVUSER } from '../../../../layout/model/app.interfaces';

@Component({
  selector: 'app-avatar',
  imports: [ButtonModule, Chip, SplitterModule, FieldsetModule, RouterModule, CommonModule ],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.scss',
  host: {
    class: 'hidden absolute top-[4.25rem] right-0 w-72 p-4 bg-surface-0 dark:bg-surface-900 border border-surface rounded-border origin-top shadow-[0px_3px_5px_rgba(0,0,0,0.02),0px_0px_2px_rgba(0,0,0,0.05),0px_1px_4px_rgba(0,0,0,0.08)]'
}

})
export class AvatarComponent {

    isLoggedIn: boolean = false;
    isDevMode: boolean = false;
    role: string | undefined;
    objectUser: User | null;

    constructor(private auth: AuthService, private route: Router) {
        this.isLoggedIn = auth.isLoggedIn();
        this.objectUser = auth.getCurrentUser();
        if(this.objectUser?.name === DEVUSER.name) {
            this.isDevMode = true;
        }
        this.role = this.objectUser?.role;
    }
    
    logout() {
       if(this.isLoggedIn) {
            this.auth.onlogout();
            this.route.navigate(['/auth/login']);
        }
    }

}
