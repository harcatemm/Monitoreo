import { computed, Injectable, signal, effect, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private config: any;
  configLoaded = signal<object | null>(null)
  isConfigLoaded = signal(false);



  constructor(private http: HttpClient) {
    effect(() => {
        const value = this.configLoaded()
        if(value)
            this.isConfigLoaded.set(true);            
    });
  } 

  async loadConfigData(): Promise<void> {
   try {
      console.log('🔄 Cargando configuración...');
      this.config = await lastValueFrom(this.http.get('./assets/config.json'));  
      this.configLoaded.set(this.config);
      console.log('✅ Configuración cargada backendUrl => ', this.config.backendUrl);
    } catch (error) {
      console.error('❌ Error cargando config.json:', error);
    }
  }

  get featureFlags() {
    return this.config?.features;
  }

  get backendUrl(): Promise<string> {   
    return Promise.resolve(this.config?.backendUrl || '');
  }

  isLoginEnabled(): boolean {    
    try {
        return this.featureFlags.login;
    }
    catch(err) {
        return false;
    }    
  }
}
