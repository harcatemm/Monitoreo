import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class OrientationService {
  constructor() {}

  // Verifica la orientación al cargar
  checkOrientation(): void {
    // Verifica si la altura es mayor que el ancho (modo vertical)
    if (window.innerHeight > window.innerWidth) {
      this.showOrientationHint();
    }
  }

  // Muestra un mensaje para orientar al usuario si no se puede bloquear la orientación
  private showOrientationHint(): void {
    alert(
      'Por favor, gira tu dispositivo para usar la aplicación en modo horizontal.'
    );
  }
}
