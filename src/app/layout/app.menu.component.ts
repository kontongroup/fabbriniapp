import { inject, OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';


import { LayoutService } from './service/app.layout.service';
import { AppMenuitemComponent } from './app.menuitem.component';
import { AuthService } from '../core/services/auth.service';
import { Role } from '../presentation/pages/auth/interfaces/RoleEnum';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html',
    standalone: true,
    imports: [AppMenuitemComponent]
})
export class AppMenuComponent implements OnInit {
    public model: MenuItem[] = [];

    private _authService = inject(AuthService);
    private _layoutService = inject(LayoutService);

    constructor() { }

    ngOnInit() {
        this.model = [
            {
                label: '',
                items: [
                    {
                        label: 'Início',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['home']
                    },
                    {
                        label: 'Agendamentos',
                        icon: 'pi pi-fw pi-table',
                        routerLink: ['appointments'],
                        visible: this._authService.hasRole([Role.Admin, Role.Patient, Role.Doctor])
                    },
                    {
                        label: 'Sistema',
                        icon: 'pi pi-fw pi-cog',
                        items: [
                            {
                                label: 'Perfil',
                                routerLink: ['system/profile'],
                                visible: this._authService.hasRole([Role.Admin, Role.Patient, Role.Doctor, Role.User])
                            },
                            {
                                label: 'Médicos',
                                routerLink: ['doctors'],
                                visible: this._authService.hasRole([Role.Admin])
                            },
                            {
                                label: 'Pacientes',
                                routerLink: ['patients'],
                                visible: this._authService.hasRole([Role.Admin])
                            },
                            {
                                label: 'Especialidades',
                                routerLink: ['especialidades'],
                                visible: this._authService.hasRole([Role.Admin])
                            },
                            {
                                label: 'Gerenciar Usuários',
                                routerLink: ['user-control/user-management'],
                                visible: this._authService.hasRole([Role.Admin])
                            },
                            {
                                label: 'Sair',
                                command: () => { this._authService.logout() }
                            },
                        ]
                    },
                ],
            },
        ];
    }
}
