import { Component, OnInit, inject } from '@angular/core';
import { Table, TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, FormBuilder, 
         ReactiveFormsModule, Validators,
         AbstractControl, ValidationErrors, 
         FormControl, AsyncValidatorFn } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { ToolbarModule } from 'primeng/toolbar';
import { Chip } from 'primeng/chip';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { MessageService, SelectItem } from 'primeng/api';
import { Observable, of, timer } from 'rxjs';
import { Roles, User, Users, notifications } from '../../../../layout/model/app.interfaces';
import { AuthService } from '../../../../layout/service/auth.service';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TableModule, InputTextModule, 
            IconFieldModule, InputIconModule, ButtonModule,
            SelectModule, ToolbarModule, Chip, ToastModule,
            PasswordModule, DividerModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss',
  standalone: true,
  providers: [MessageService]
})

export class UsuariosComponent implements OnInit {
    
    userInfoForm!: FormGroup;
    confirmPassControl!: FormControl;
    private userDataFB = inject(FormBuilder);
    SelectRoles!: SelectItem[];
    users!: User[];
    selectedUser!: User | null;
    initials: string = '?';
    clonedUsers: { [s: string]: User } = {};
    isUserInfoVisible = false;
    userSelected = false;
    value!: string;
    isOnCellEdit = false;

    constructor(private messageService: MessageService, private authService: AuthService) {
        this.SelectRoles = [
            { label: 'Administrador', value: Roles.administrador },
            { label: 'Monitoreo', value: Roles.monitoreo },
            { label: 'Soporte', value: Roles.soporte },
            { label: 'Invitado', value: Roles.invitado }
        ];
    }

    ngOnInit() {
        this.loadAllUserFromAPI();        
    }

    loadAllUserFromAPI() {
        this.authService.loadAllUser().subscribe({
            next: (users: Users) => {
                this.users = users.usuarios;                
                this.setNotification({ 
                                        severity: notifications.severity.success, 
                                        summary: notifications.summary.loaded, 
                                        detail: users.usuarios.length + ' Usuarios Cargados' 
                                    });
            }
        });
    }

    onSubmit() {
        if (this.userSelected == false && this.selectedUser == null) {
           this.addUser();
        }
        else {
            if(this.userInfoForm.valid) { 
                this.editUser(this.userInfoForm.value);
            }
        }         
    }

    addUser() {
        if(this.userInfoForm.valid) {
            this.authService.saveUser(this.userInfoForm.value).subscribe({
                next: (resp) => {
                    if(resp == true) {
                        this.loadAllUserFromAPI(); 
                        this.onRemoveUser(null); // Limpia el formulario y la selección
                        this.setNotification({
                            severity: notifications.severity.success, 
                            summary: notifications.summary.save, 
                            detail: 'Usuario Guardado Correctamente' 
                        });
                    }
                },
                error: (err) => {
                    this.setNotification({
                        severity: notifications.severity.error, 
                        summary: notifications.summary.saveError, 
                        detail: 'Error al Guardar el Usuario: '                        
                    });
                }
            });
        }
    }

    editUser(data: any) {
        this.authService.editUser(data).subscribe({
            next: (resp) => {
                if(resp == true) {
                    this.loadAllUserFromAPI(); 
                    this.onRemoveUser(null); // Limpia el formulario y la selección
                    this.setNotification({
                        severity: notifications.severity.success, 
                        summary: notifications.summary.save, 
                        detail: 'Cambios Guardado Correctamente' 
                    });
                }
            },
            error: (err) => {
                this.setNotification({
                    severity: notifications.severity.error, 
                    summary: notifications.summary.saveError, 
                    detail: 'Error al guardar los cambios'                      
                });
            }
        });        
    }


    onCancel() {
        this.isUserInfoVisible = false;
        this.userSelected = false;
        this.selectedUser = null;
        this.userInfoForm.reset();
        this.confirmPassControl.reset();
        this.setNotification({ 
                                severity: notifications.severity.warn,
                                summary: notifications.summary.unselected, 
                                detail: 'Formulario Cancelado' 
                            });
    }

    onRowEditInit(user: User) {
        this.clonedUsers[user.id as string] = { ...user };
        this.isOnCellEdit = true;
    }

    onRowEditSave(user: User) {
        this.isOnCellEdit = false;
        this.editUser(user);        
    }

    onRowEditCancel(user: User, index: number) {
        this.users[index] = this.clonedUsers[user.id as string];
        delete this.clonedUsers[user.id as string];
        this.isOnCellEdit = false;
    }

    getSeverity(status: string) {
        switch (status) {
            case 'INSTOCK':
                return 'success';
            case 'LOWSTOCK':
                return 'warn';
            case 'OUTOFSTOCK':
                return 'danger';
        }
        return ''
    }

    onRowSelect(event: any) {

        // Evita que se ejecute la lógica si se está editando una celda
        if(this.isOnCellEdit) {
            this.selectedUser = null;
            return; 
        }

        this.userSelected = true;
        this.getInicials(event.data.name);
        this.formInitialization(event.data);
        this.setNotification({ 
                                severity: notifications.severity.info,
                                summary: notifications.summary.selected, 
                                detail: event.data.name 
                            });
         
    }

    onRowUnselect(event: any) {

        // Evita que se ejecute la lógica si se está editando una celda
        if(this.isOnCellEdit) {
            this.selectedUser = null;
            return; 
        }

        this.onRemoveUser(null);
        this.setNotification({ 
                                severity: notifications.severity.info,
                                summary: notifications.summary.unselected, 
                                detail: event.data.name 
                            });
    }

    activeUserInfo() {
        this.isUserInfoVisible = !this.isUserInfoVisible;        
    }

    getInicials(name: any) {
        if(name)
            this.initials = name.toUpperCase().slice(0, 2);        
    }

    onRemoveUser(event: any) {        
        this.setNotification({ 
                                severity: notifications.severity.info,
                                summary: notifications.summary.unselected, 
                                detail: this.selectedUser?.name 
                            });
        this.userSelected = false;  //Desactiva el control p-chip 
        this.selectedUser = null;   //elimina la selección del usuario
        this.isUserInfoVisible = false; //oculta el panel de información del usuario
    }

    setNotification(data: any) {
        this.messageService.add({ 
                                    severity: data.severity, 
                                    summary: data.summary, 
                                    detail: data.detail 
                                });
    }


    formInitialization(data?: User | null) {
        
        this.confirmPassControl = new FormControl('', [Validators.required]); 
        this.userInfoForm = this.userDataFB.group({
            id: [data ? data.id : '0'],
            name: [data ? data.name : '', [Validators.required]],
            username: [data ? data.username : '', [Validators.required, Validators.email]],
            area: [data ? data.area : 'TIC', [Validators.required]],
            pass: [data ? data.pass : '', 
            {                                             
                Validators:[Validators.required, Validators.minLength(4)],
                asyncValidators: [this.passwordMatchValidator(1)],
                updateOn: 'blur'
            }],
            role: [data ? data.role : '', [Validators.required]]
        });

        this.confirmPassControl = new FormControl(
                                        data ? data.pass : '', 
                                        [Validators.required],
                                        [this.passwordMatchValidator(2)]
                                    );
        
        this.userInfoForm.get('pass')?.valueChanges.subscribe(() => {
           this.confirmPassControl.updateValueAndValidity({ emitEvent: false });
        });

        this.confirmPassControl.valueChanges.subscribe(newvalue => {
            this.userInfoForm.get('pass')?.updateValueAndValidity();            
        });

        if(!data) {
            this.userInfoForm.markAsUntouched();
            this.confirmPassControl.markAsUntouched();            
        }
    }   
    
    hasFormError(errorName: string): boolean | undefined {
        return this.userInfoForm.hasError(errorName) && (this.userInfoForm.touched || this.userInfoForm.dirty);
    }

    passwordMatchValidator(entry: number): AsyncValidatorFn {
        return (Control: AbstractControl): Observable<ValidationErrors | null> => {
            const output: any = {};
            let password = '';
            let confirmPassword = '';
            if(entry === 1)
            {
                password = Control.value;
                confirmPassword = this.confirmPassControl.value; 
            }
            else if(entry === 2) {
                confirmPassword = Control.value;
                password = this.userInfoForm.get('pass')?.value;    
            }             
            
            if(password) {
                if(password.length < 4) {
                    output.minLength = true;                
                }
            }

            if((password && !confirmPassword) || (password !== confirmPassword)) {
                output.passwordMismatch = true;                
            }   
            
            return of(output);
        }
    }

    addNewUser() {
        this.formInitialization(null);
        this.isUserInfoVisible = true;
        this.userSelected = false; 
        this.selectedUser = null;         
    }       

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
