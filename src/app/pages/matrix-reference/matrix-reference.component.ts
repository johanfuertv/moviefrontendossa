import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-matrix-reference',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <div class="matrix-container">
      <!-- Hero Section -->
      <section class="matrix-hero">
        <div class="matrix-hero-content">
          <div class="hero-text">
            <h1 class="matrix-title">THE MATRIX</h1>
            <p class="matrix-tagline">La realidad es solo una ilusión</p>
            <div class="matrix-details">
              <span class="detail-item">1999</span>
              <span class="detail-separator">•</span>
              <span class="detail-item">136 min</span>
              <span class="detail-separator">•</span>
              <span class="detail-item">Ciencia Ficción</span>
            </div>
          </div>
          <div class="hero-poster">
            <img src="assets/images/matrix-poster.jpg" alt="The Matrix Poster" class="matrix-poster-img">
            <div class="poster-glow"></div>
          </div>
        </div>
        <div class="matrix-code-rain">
          <div class="code-column" *ngFor="let col of codeColumns; let i = index" 
               [style.left.%]="i * 5" 
               [style.animation-delay]="'-' + (i * 0.5) + 's'">
            {{getMatrixCode()}}
          </div>
        </div>
      </section>

      <!-- Movie Information -->
      <section class="movie-info">
        <div class="info-container">
          <!-- Synopsis -->
          <mat-card class="info-card synopsis-card">
            <mat-card-header>
              <mat-card-title class="section-title">
                <mat-icon>description</mat-icon>
                Sinopsis
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <p class="synopsis-text">
                Neo, un programador de software, es contactado por un misterioso grupo de hackers que le revelan 
                una verdad impactante: el mundo que conoce es una simulación por computadora llamada "Matrix". 
                Bajo la guía de Morfeo, Neo debe elegir entre la cómoda ilusión de la realidad simulada o 
                la dolorosa verdad del mundo real devastado por las máquinas.
              </p>
            </mat-card-content>
          </mat-card>

          <!-- Cast & Crew -->
          <mat-card class="info-card cast-card">
            <mat-card-header>
              <mat-card-title class="section-title">
                <mat-icon>people</mat-icon>
                Reparto Principal
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="cast-grid">
                <div class="cast-member">
                  <strong>Keanu Reeves</strong>
                  <span>Neo / Thomas Anderson</span>
                </div>
                <div class="cast-member">
                  <strong>Laurence Fishburne</strong>
                  <span>Morfeo</span>
                </div>
                <div class="cast-member">
                  <strong>Carrie-Anne Moss</strong>
                  <span>Trinity</span>
                </div>
                <div class="cast-member">
                  <strong>Hugo Weaving</strong>
                  <span>Agente Smith</span>
                </div>
              </div>
              
              <mat-divider class="divider"></mat-divider>
              
              <div class="crew-info">
                <div class="crew-member">
                  <strong>Directores:</strong> Lana Wachowski, Lilly Wachowski
                </div>
                <div class="crew-member">
                  <strong>Productores:</strong> Joel Silver
                </div>
                <div class="crew-member">
                  <strong>Música:</strong> Don Davis
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Technical Details -->
          <mat-card class="info-card tech-card">
            <mat-card-header>
              <mat-card-title class="section-title">
                <mat-icon>settings</mat-icon>
                Detalles Técnicos
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="tech-specs">
                <div class="spec-item">
                  <span class="spec-label">Formato:</span>
                  <span class="spec-value">Digital 4K, IMAX</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Audio:</span>
                  <span class="spec-value">Dolby Atmos, DTS-X</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Aspectos:</span>
                  <span class="spec-value">2.39:1</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Clasificación:</span>
                  <span class="spec-value">R</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Awards & Recognition -->
          <mat-card class="info-card awards-card">
            <mat-card-header>
              <mat-card-title class="section-title">
                <mat-icon>emoji_events</mat-icon>
                Premios y Reconocimientos
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="awards-list">
                <div class="award-item">
                  <mat-icon class="award-icon">stars</mat-icon>
                  <div class="award-details">
                    <strong>4 Premios Oscar</strong>
                    <span>Mejores Efectos Visuales, Edición de Sonido, Mezcla de Sonido, Edición</span>
                  </div>
                </div>
                <div class="award-item">
                  <mat-icon class="award-icon">local_movies</mat-icon>
                  <div class="award-details">
                    <strong>BAFTA Awards</strong>
                    <span>Mejores Efectos Visuales Especiales</span>
                  </div>
                </div>
                <div class="award-item">
                  <mat-icon class="award-icon">trending_up</mat-icon>
                  <div class="award-details">
                    <strong>Impacto Cultural</strong>
                    <span>Revolucionó el cine de ciencia ficción y la cultura popular</span>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </section>

      <!-- Action Buttons -->
      <section class="action-section">
        <div class="action-buttons">
          <button mat-raised-button class="primary-action-btn" (click)="bookTicket()">
            <mat-icon>confirmation_number</mat-icon>
            Reservar Entradas
          </button>
          <button mat-raised-button class="secondary-action-btn" (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
            Volver al Inicio
          </button>
          <button mat-raised-button class="trailer-btn" (click)="watchTrailer()">
            <mat-icon>play_circle</mat-icon>
            Ver Tráiler
          </button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .matrix-container {
      min-height: 100vh;
      background: #000;
      color: #00ff00;
      font-family: 'Courier New', monospace;
    }

    // Hero Section
    .matrix-hero {
      position: relative;
      background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
      padding: 80px 0;
      overflow: hidden;
      min-height: 70vh;
      display: flex;
      align-items: center;
    }

    .matrix-hero-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 40px;
      position: relative;
      z-index: 2;
    }

    .hero-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .matrix-title {
      font-size: clamp(3rem, 8vw, 6rem);
      font-weight: 900;
      margin: 0 0 20px;
      background: linear-gradient(45deg, #00ff00, #00cc00, #ffffff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-shadow: 0 0 30px rgba(0, 255, 0, 0.5);
      letter-spacing: 4px;
      line-height: 1;
    }

    .matrix-tagline {
      font-size: 1.5rem;
      color: #00cc00;
      margin: 0 0 30px;
      font-style: italic;
      text-shadow: 0 0 10px rgba(0, 255, 0, 0.3);
    }

    .matrix-details {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 1.1rem;
      color: #cccccc;
    }

    .detail-item {
      padding: 8px 16px;
      background: rgba(0, 255, 0, 0.1);
      border: 1px solid rgba(0, 255, 0, 0.3);
      border-radius: 20px;
      font-weight: 500;
    }

    .detail-separator {
      color: #00ff00;
      font-weight: bold;
    }

    .hero-poster {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .matrix-poster-img {
      max-width: 100%;
      height: auto;
      border-radius: 20px;
      box-shadow: 0 0 50px rgba(0, 255, 0, 0.3);
      transition: all 0.3s ease;
    }

    .matrix-poster-img:hover {
      transform: scale(1.05);
      box-shadow: 0 0 80px rgba(0, 255, 0, 0.5);
    }

    .poster-glow {
      position: absolute;
      top: -20px;
      left: -20px;
      right: -20px;
      bottom: -20px;
      background: radial-gradient(circle, rgba(0, 255, 0, 0.2) 0%, transparent 70%);
      border-radius: 30px;
      z-index: -1;
    }

    // Matrix Code Rain Effect
    .matrix-code-rain {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .code-column {
      position: absolute;
      top: -100%;
      font-size: 14px;
      color: #00ff00;
      opacity: 0.3;
      animation: matrix-fall 8s linear infinite;
      font-family: 'Courier New', monospace;
    }

    .code-column:nth-child(odd) {
      animation-delay: -2s;
    }

    .code-column:nth-child(even) {
      animation-delay: -4s;
    }

    @keyframes matrix-fall {
      0% {
        transform: translateY(-100vh);
      }
      100% {
        transform: translateY(100vh);
      }
    }

    // Info Section
    .movie-info {
      padding: 60px 0;
      background: linear-gradient(135deg, #111111 0%, #1a1a2e 100%);
    }

    .info-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 40px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 30px;
    }

    .info-card {
      background: rgba(0, 0, 0, 0.8) !important;
      border: 1px solid rgba(0, 255, 0, 0.3);
      border-radius: 16px;
      box-shadow: 0 0 30px rgba(0, 255, 0, 0.1);
      backdrop-filter: blur(10px);
    }

    .section-title {
      color: #00ff00 !important;
      font-weight: 600 !important;
      display: flex;
      align-items: center;
      gap: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .section-title mat-icon {
      color: #00ff00;
    }

    .synopsis-text {
      color: #cccccc;
      line-height: 1.8;
      font-size: 1.1rem;
      margin: 0;
    }

    .cast-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }

    .cast-member {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px;
      background: rgba(0, 255, 0, 0.05);
      border-radius: 8px;
      border: 1px solid rgba(0, 255, 0, 0.2);
    }

    .cast-member strong {
      color: #00ff00;
      font-size: 1rem;
    }

    .cast-member span {
      color: #999999;
      font-size: 0.9rem;
    }

    .divider {
      background: rgba(0, 255, 0, 0.3) !important;
      margin: 20px 0 !important;
    }

    .crew-info {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .crew-member {
      color: #cccccc;
    }

    .crew-member strong {
      color: #00ff00;
    }

    .tech-specs {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .spec-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid rgba(0, 255, 0, 0.1);
    }

    .spec-item:last-child {
      border-bottom: none;
    }

    .spec-label {
      color: #00ff00;
      font-weight: 600;
    }

    .spec-value {
      color: #cccccc;
    }

    .awards-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .award-item {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 16px;
      background: rgba(0, 255, 0, 0.05);
      border-radius: 12px;
      border: 1px solid rgba(0, 255, 0, 0.2);
    }

    .award-icon {
      color: #00ff00 !important;
      margin-top: 4px;
    }

    .award-details {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .award-details strong {
      color: #00ff00;
      font-size: 1.1rem;
    }

    .award-details span {
      color: #999999;
      font-size: 0.95rem;
    }

    // Action Section
    .action-section {
      padding: 60px 0;
      background: #000;
      text-align: center;
    }

    .action-buttons {
      display: flex;
      justify-content: center;
      gap: 24px;
      flex-wrap: wrap;
    }

    .primary-action-btn {
      background: linear-gradient(45deg, #00ff00, #00cc00) !important;
      color: #000 !important;
      font-weight: 700 !important;
      padding: 16px 32px !important;
      font-size: 1.1rem !important;
      border-radius: 12px !important;
      text-transform: uppercase !important;
      letter-spacing: 1px !important;
      box-shadow: 0 0 30px rgba(0, 255, 0, 0.4) !important;
      transition: all 0.3s ease !important;
    }

    .primary-action-btn:hover {
      transform: translateY(-3px) !important;
      box-shadow: 0 0 50px rgba(0, 255, 0, 0.6) !important;
    }

    .secondary-action-btn {
      background: transparent !important;
      color: #00ff00 !important;
      border: 2px solid #00ff00 !important;
      font-weight: 600 !important;
      padding: 14px 28px !important;
      border-radius: 12px !important;
      text-transform: uppercase !important;
      letter-spacing: 1px !important;
      transition: all 0.3s ease !important;
    }

    .secondary-action-btn:hover {
      background: rgba(0, 255, 0, 0.1) !important;
      transform: translateY(-2px) !important;
    }

    .trailer-btn {
      background: linear-gradient(45deg, #ff0040, #cc0033) !important;
      color: white !important;
      font-weight: 600 !important;
      padding: 14px 28px !important;
      border-radius: 12px !important;
      text-transform: uppercase !important;
      letter-spacing: 1px !important;
      transition: all 0.3s ease !important;
    }

    .trailer-btn:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 0 30px rgba(255, 0, 64, 0.4) !important;
    }

    // Responsive Design
    @media (max-width: 1024px) {
      .matrix-hero-content {
        grid-template-columns: 1fr;
        text-align: center;
        gap: 40px;
      }
      
      .info-container {
        grid-template-columns: 1fr;
        padding: 0 20px;
      }
    }

    @media (max-width: 768px) {
      .matrix-hero {
        padding: 60px 0;
      }
      
      .matrix-hero-content {
        padding: 0 20px;
        gap: 30px;
      }
      
      .action-buttons {
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }
      
      .action-buttons button {
        width: 100%;
        max-width: 300px;
      }
      
      .cast-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 480px) {
      .matrix-title {
        font-size: 2.5rem;
        letter-spacing: 2px;
      }
      
      .matrix-details {
        flex-direction: column;
        gap: 8px;
      }
      
      .detail-separator {
        display: none;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MatrixReferenceComponent {
  private readonly router = inject(Router);

  // Para el efecto de lluvia de código Matrix
  protected readonly codeColumns = Array.from({ length: 20 }, (_, i) => i);

  protected getMatrixCode(): string {
    const characters = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789';
    let result = '';
    for (let i = 0; i < 25; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length)) + '\n';
    }
    return result;
  }

  protected bookTicket(): void {
    // Navegar a la página de compra o mostrar modal
    alert('¡Función de reserva de entradas próximamente! 🎬');
  }

  protected goBack(): void {
    this.router.navigate(['/']);
  }

  protected watchTrailer(): void {
    // Abrir tráiler en nueva ventana o modal
    window.open('https://www.youtube.com/watch?v=vKQi3bBA1y8', '_blank');
  }
}
