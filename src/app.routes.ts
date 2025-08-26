import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Notfound } from './app/pages/notfound/notfound';
import { Inicio } from './app/pages/inicio/inicio';
import { authGuard } from './app/pages/auth/guards/auth.guard';
import { adminGuard } from './app/pages/auth/guards/admin.guard';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            { path: '', component: Inicio },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') }
        ],
        canActivate: [authGuard]
    },
    { 
        path: 'auth',
        loadChildren: () => import('./app/pages/auth/auth.routes'),
        //canMatch:[adminGuard],
        
    },
    { path: '**', component: Notfound },   
];
