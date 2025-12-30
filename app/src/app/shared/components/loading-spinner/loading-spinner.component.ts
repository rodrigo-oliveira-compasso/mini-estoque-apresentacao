import { Component } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="spinner-container">
      <mat-spinner diameter="50"></mat-spinner>
      <p>Carregando...</p>
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    
    p {
      margin-top: 16px;
      color: #666;
    }
  `]
})
export class LoadingSpinnerComponent { }