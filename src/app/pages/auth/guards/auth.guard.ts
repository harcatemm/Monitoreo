import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../../layout/service/auth.service';
import { ConfigService } from '../../../layout/service/config.service';

export const authGuard: CanActivateFn = async () => {
    const router = inject(Router);
    const auth = inject(AuthService);
    const configService = inject(ConfigService);
    if(!configService.isConfigLoaded())
        await configService.loadConfigData();
    
    auth.backendUrl.set(configService.backendUrl);
        
    if(!configService.isLoginEnabled()) {
        if(auth.isLoggedIn())
            return true;

        router.navigate(['/auth/login']);
        return false;
    }    
    /*esto es para asociar un usuario al avatar, en modo de desarrollador*/
    await auth.devUser(null);
    return configService.isLoginEnabled();
}