import {  Component,           
          Input, 
          Output, 
          EventEmitter, 
          inject, 
          ChangeDetectionStrategy, 
          ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea'; 
import {  FormsModule, 
          FormBuilder, 
          ReactiveFormsModule, 
          FormGroup, 
          Validators, 
          AsyncValidatorFn, 
          AbstractControl,
          ValidationErrors } from '@angular/forms';
import { Observable, of, timer } from 'rxjs';
import { UrlCheckService } from '../../../../layout/service/url-chek.service';
import { appStatusBase, appStatus, appInfo, EstadosBaseApp  } from '../../../../layout/model/app.interfaces';
import { ToggleButton } from 'primeng/togglebutton';


@Component({
  selector: 'app-cambios-app',
  imports: [
    CommonModule, 
    TableModule, 
    DialogModule, 
    ButtonModule,
    InputIconModule,
    IconFieldModule,
    TableModule,
    InputTextModule,    
    TextareaModule,
    FormsModule,
    ReactiveFormsModule,
    ToggleButton
  ],
  templateUrl: './cambios-app.component.html',
  styleUrl: './cambios-app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CambiosAppComponent {
  appInfoForm!: FormGroup;
  private urlDataForm = inject(FormBuilder);
  respuestaGuardarCambios: string = '';
  EstadoAplicacionCSSClass: string = '';
  private _datosApp!: appStatus;
  @Output() eventCerrarModal = new EventEmitter< { ModalGuardarCambios: boolean, guardarCambiosEvento: boolean } >();
  @Input() 
  set datosApp(value: appStatus) {
    if (JSON.stringify(this._datosApp) === JSON.stringify(value)) {
      return; // mismo valor, no hacer nada
    }
  
    this._datosApp = value;
  
    if (!this.appInfoForm) {
      this.inicializarForm(); 
    }
  }

  get datosApp(): any {
    return this._datosApp;
  }


  constructor(private urlCheckService: UrlCheckService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.datosApp ??= appStatusBase;    
  } 

  //Guarda cambios realizados sobre la aplicacion
  onSubmit() {
    if(this.appInfoForm.valid){
      
      this.validaciones();

      this.urlCheckService.GuardarCambiosApp(this.appInfoForm.value).subscribe({
        next: (resp) => {
          if(resp) {
            this.respuestaGuardarCambios = 'OK';
            this.cdr.markForCheck();
            this.cerrarModalEditar(2);
          }
          else {
            this.respuestaGuardarCambios = 'Error';            
          }
        },
        error: (err) => {
          console.log(err);
        }
       });
    }
  }

  //evento para cerrar Modal en el componente de monitoreo
  cerrarModalEditar(tipoDeEvento: number) {
    let ModalGuardarCambios = false;
    let guardarCambiosEvento = false;

    if(tipoDeEvento == 1) {
      this.inicializarForm();      
      this.eventCerrarModal.emit({ ModalGuardarCambios, guardarCambiosEvento} );    
    }
    else if (tipoDeEvento == 2) {
      guardarCambiosEvento = true;
      this.eventCerrarModal.emit({ ModalGuardarCambios, guardarCambiosEvento} );    
    }
  }

  inicializarForm() {
    this.appInfoForm = this.urlDataForm.group({
      app: this.urlDataForm.group ({
        id: [this.datosApp.app.id],
        nombre: [this.datosApp?.app.nombre, {
                                              Validators: [Validators.required],
                                              asyncValidators: [this.ValidacionNombre()],
                                              updateOn: 'blur'
                                            }],
        url: [this.datosApp.app.url],
        status: [this.obtenerEstadoInicialApp()],
        descripcion: [this.datosApp.app.descripcion]
      }),
      appDetalle: this.urlDataForm.group ({
          id: [this.datosApp.app.id],
          arearesponsable: [this.datosApp.detalle.arearesponsable, [Validators.required]],
          personaresponsable: [this.datosApp.detalle.personaresponsable, [Validators.required]],
          emailpersonaresponsable: [this.datosApp.detalle.emailpersonaresponsable, [Validators.required, Validators.email]],
          plataformadedesarrollo: [this.datosApp.detalle.plataformadedesarrollo],
          servidordeapp: [this.datosApp.detalle.servidordeapp],
          servidordb: [this.datosApp?.detalle.servidordb],
          urldiagramaarquitectura: [this.datosApp.detalle.urldiagramaarquitectura]
      }),
    })
  }

  validaciones() {
    const id = this.appInfoForm.get('app.id')?.value
    if(id === 'app-newapp')
      this.validacionNuevaApp();

    this.validarEstadoApp();
  }

  validarEstadoApp() {
    const statusControl = this.appInfoForm.get('app.status');
    if(statusControl?.value) 
      statusControl.setValue(EstadosBaseApp.otro);
    else 
      statusControl?.setValue(EstadosBaseApp.detenida);    
  }

  ValidacionNombre(): AsyncValidatorFn  {
   return (Control: AbstractControl): Observable<ValidationErrors | null> => {
      const nombreApp = Control.value;
      if(!nombreApp) {
        return of(null);
      }

      if(nombreApp === appStatusBase.app.nombre) {
        return of({ InvalidName: true })
      }
      
      if(nombreApp.length < 6)
        return of ({ MinLength : true})   

      return of(null)    
    }
  }

  // Validacion de la longitud del nombre y asignacion del Id a la app
  validacionNuevaApp() {
    let nombreApp = this.appInfoForm.get('app.nombre')?.value;
    if(nombreApp.length <= 30)
      nombreApp = nombreApp.replaceAll(' ', '');
    else {
      let arrayNombre  = nombreApp.split(' ');
      nombreApp = arrayNombre[0] + arrayNombre[1]
    }

    this.appInfoForm.get('app.id')?.setValue('app-' + nombreApp);
    this.appInfoForm.get('appDetalle.id')?.setValue('app-' + nombreApp);    
  }  

  obtenerEstadoInicialApp () {
    const s = this.datosApp.app.status;
    this.EstadoAplicacionCSSClass = (s === EstadosBaseApp.detenida ? 'status-off' :'status-on');
    return s === EstadosBaseApp.detenida ? false : true;
  }

  CambioDeEstado() {
    const s = this.appInfoForm.get('app.status')?.value
    this.EstadoAplicacionCSSClass = s ? 'status-on': 'status-off';
  }
}
