import {
    Component,
    ElementRef,
    inject,
    ViewChild
} from '@angular/core';

import { MenuItem } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { LayoutService } from "./service/app.layout.service";
import { ToolbarModule } from 'primeng/toolbar';
import { AuthService } from '../core/services/auth.service';
@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html',
    standalone: true,
    imports: [
        RouterLink,
        CommonModule,
        ToolbarModule
    ],
})
export class AppTopBarComponent {

    public items!: MenuItem[];
    public userMenuVisible = false;

    public layoutService = inject(LayoutService);
    private _authService = inject(AuthService);

    @ViewChild('topbarmenu') menu!: ElementRef;
    @ViewChild('menubutton') menuButton!: ElementRef;
    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    constructor() { }
    sair() {
        this._authService.logout();
    }
}
