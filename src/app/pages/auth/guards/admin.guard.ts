import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRoute } from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthService } from '../../../layout/service/auth.service'; 
import { ConfigService } from '../../../layout/service/config.service';

export const adminGuard: CanActivateFn = async () => {
    
    return true;
}