import { Component, inject, input, output } from '@angular/core';
import { LucideArrowUpRight, LucideVolume2 } from '@lucide/angular';
import type { CropScanReport } from '../../core/crops/plant-photo-scanner';
import { LanguageService } from '../../core/i18n/language.service';

@Component({
  selector: 'app-crop-scan-report',
  imports: [LucideArrowUpRight, LucideVolume2],
  template: `
    <article class="scan-report-shell" [class]="'status-' + report().status">
      <div class="scan-report-top">
        @if (photoUrl()) {
          <div class="scan-photo-thumb">
            <img [src]="photoUrl()" [alt]="report().cropAndStage" />
          </div>
        }
        <div class="scan-status-col">
          <span class="scan-status-pill" [class]="'pill-' + report().status">{{ report().statusLabel }}</span>
          <h3>{{ txt('પાક ફોટો વિશ્લેષણ રિપોર્ટ', 'फसल फोटो विश्लेषण रिपोर्ट', 'Crop Photo Scan Report') }}</h3>
          <p class="scan-crop-line">{{ report().cropAndStage }}</p>
          <div class="scan-top-btns">
            <button type="button" class="listen-btn" (click)="listen.emit(report().spokenSummary)">
              <svg lucideVolume2 [size]="15"></svg> {{ txt('બધું સાંભળો', 'पूरी रिपोर्ट सुनें', 'Listen Report') }}
            </button>
            <button type="button" class="followup-btn" (click)="askMore.emit()">
              {{ txt('AI મિત્રમાં વધુ પૂછો', 'AI मित्र से आगे पूछें', 'Ask Follow-up in AI Chat') }}
              <svg lucideArrowUpRight [size]="14"></svg>
            </button>
          </div>
        </div>
      </div>

      <div class="scan-sections-grid">
        <section class="scan-point">
          <strong>1. {{ txt('પાકની ઓળખ અને વૃદ્ધિનો તબક્કો', 'फसल की पहचान व विकास चरण', 'Crop Details & Growth Stage') }}</strong>
          <p>{{ report().cropAndStage }}</p>
        </section>

        <section class="scan-point">
          <strong>2. {{ txt('છોડની આરોગ્ય તપાસ', 'पौधे की स्वास्थ्य जाँच', 'Health Analysis') }}</strong>
          <p>{{ report().healthCheck }}</p>
          @if (report().confidenceNote) {
            <p style="margin-top:6px;font-size:12px;color:#475e4d;">ℹ️ {{ report().confidenceNote }}</p>
          }
        </section>

        <section class="scan-point">
          <strong>3. {{ txt('રોગ, જીવાત અથવા પોષક તત્ત્વોની ઉણપની ઓળખ', 'रोग, कीट या पोषक कमी की पहचान', 'Problem / Pest / Nutrient Detection') }}</strong>
          <p>{{ report().problemDetection }}</p>
        </section>

        <section class="scan-point" [class.healthy-card]="report().status === 'healthy'">
          <strong>4. {{ txt('છોડ તંદુરસ્ત (Healthy) સ્થિતિ', 'पौधा स्वस्थ (Healthy) स्थिति', 'Healthy Plant Check') }}</strong>
          <p>{{ report().healthySummary }}</p>
        </section>

        <section class="scan-point span-full">
          <strong>5. {{ txt('સંભવિત કારણ અને સુરક્ષિત ઉકેલ', 'संभावित कारण व सुरक्षित समाधान', 'Possible Cause & Recommended Solution') }}</strong>
          <p>{{ report().causeAndSolution }}</p>
          @if (report().advisorNote) {
            <p class="advisor-subnote"><strong>{{ txt('AI સહાયક નોંધ', 'AI सहायक नोट', 'AI Advisor Note') }}:</strong> {{ report().advisorNote }}</p>
          }
        </section>

        <section class="scan-point">
          <strong>6. {{ txt('ખેડૂતે હવે શું કરવું (Step-by-Step)', 'किसान को अब क्या करना है (Step-by-Step)', 'Recommended Next Steps') }}</strong>
          <ul>
            @for (step of report().stepByStepActions; track $index) {
              <li>{{ step }}</li>
            }
          </ul>
        </section>

        <section class="scan-point">
          <strong>7. {{ txt('આગામી દિવસોમાં દૈનિક નિરીક્ષણ', 'आने वाले दिनों की दैनिक निगरानी', 'Daily Monitoring Plan') }}</strong>
          <ul>
            @for (item of report().dailyMonitoring; track $index) {
              <li>{{ item }}</li>
            }
          </ul>
        </section>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; margin-top: 18px; }
    .scan-report-shell { display: grid; gap: 16px; padding: 18px; background: #f8fcf8; border: 1.5px solid #cde9cf; border-radius: 20px; box-shadow: 0 8px 24px rgba(17, 58, 33, .06); }
    .scan-report-shell.status-healthy { border-color: #16a34a; background: #f3fbf4; }
    .scan-report-shell.status-attention { border-color: #eab308; background: #fffdf5; }
    .scan-report-shell.status-unclear { border-color: #0284c7; background: #f0f9ff; }
    .scan-report-top { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 16px; align-items: center; }
    .scan-photo-thumb { border-radius: 16px; overflow: hidden; border: 2px solid #ffffff; box-shadow: 0 6px 18px rgba(17, 58, 33, .14); max-height: 190px; }
    .scan-photo-thumb img { width: 100%; height: 100%; max-height: 190px; object-fit: cover; display: block; }
    .scan-status-col { display: grid; gap: 7px; }
    .scan-status-pill { width: fit-content; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .pill-healthy { background: #dcfce7; color: #15803d; }
    .pill-attention { background: #fef3c7; color: #b45309; }
    .pill-unclear { background: #e0f2fe; color: #0369a1; }
    .scan-status-col h3 { margin: 0; color: #143620; font-family: var(--font-display); font-size: 20px; }
    .scan-crop-line { margin: 0; color: #364e3d; font-size: 13px; font-weight: 600; }
    .scan-top-btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
    .listen-btn, .followup-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 13px; border-radius: 999px; font-size: 12px; font-weight: 700; cursor: pointer; }
    .listen-btn { color: #fff; background: #15803d; border: 0; }
    .followup-btn { color: #15803d; background: #ffffff; border: 1px solid #9dd4a5; }
    .scan-sections-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .scan-point { display: grid; gap: 6px; padding: 13px 14px; background: #ffffff; border: 1px solid #dfebe1; border-radius: 14px; align-content: start; }
    .scan-point.span-full { grid-column: 1 / -1; }
    .scan-point.healthy-card { background: #effaf0; border-color: #86efac; }
    .scan-point strong { color: #14532d; font-size: 13px; }
    .scan-point p { margin: 0; color: #243b2a; font-size: 13px; line-height: 1.58; }
    .scan-point ul { margin: 0; padding-left: 18px; display: grid; gap: 5px; color: #243b2a; font-size: 13px; line-height: 1.5; }
    .advisor-subnote { margin-top: 4px !important; padding: 8px 10px; background: #f8fcf8; border-radius: 10px; font-size: 12.5px !important; color: #47624e !important; }
    @media (max-width: 720px) {
      .scan-report-top, .scan-sections-grid { grid-template-columns: 1fr; }
      .scan-photo-thumb { max-width: 240px; }
    }
  `]
})
export class CropScanReportComponent {
  private readonly language = inject(LanguageService);

  readonly report = input.required<CropScanReport>();
  readonly photoUrl = input<string | null>(null);
  readonly listen = output<string>();
  readonly askMore = output<void>();

  protected txt(gu: string, hi: string, en: string): string {
    const lang = this.language.language();
    return lang === 'hi' ? hi : lang === 'en' ? en : gu;
  }
}
