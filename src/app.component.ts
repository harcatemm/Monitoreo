import { Component, AfterViewInit, Renderer2 } from '@angular/core';
import { RouterModule } from '@angular/router';
import { OrientationService } from './app/layout/service/orientacion.service';
declare var google: any;


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule],
  template: `<router-outlet></router-outlet>`
})

export class AppComponent{

  constructor(
    private orientationService: OrientationService,
    private renderer: Renderer2

  ) { }

  ngOnInit(): void {
    // Revisar la orientación al cargar
    //this.orientationService.checkOrientation();
  }
}


