import { Component, Input } from '@angular/core';
import type { CropStage } from '../../core/crops/crop-lifecycle';

interface Leaf {
  x: number;
  y: number;
  rotation: number;
  width: number;
  height: number;
}

@Component({
  selector: 'app-crop-growth-illustration',
  template: `
    <svg viewBox="0 0 320 180" role="img" [attr.aria-label]="altText">
      <defs>
        <linearGradient id="kmSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" [attr.stop-color]="stage === 'maturity' || stage === 'harvest' ? '#fef3c7' : '#e6f4ea'" />
          <stop offset="100%" stop-color="#f7fbf7" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#kmSky)" />
      <circle cx="268" cy="36" r="20" fill="#fbbf24" opacity=".88" />
      <path d="M0 112 Q76 76 151 111 T320 100 V140 H0Z" [attr.fill]="stage === 'harvest' ? '#d9c27e' : '#a5c78b'" />
      <path d="M0 126 Q88 97 170 128 T320 117 V145 H0Z" [attr.fill]="stage === 'harvest' ? '#c2a65a' : '#78a96e'" />
      <!-- Ploughed Khet Soil -->
      <path d="M0 140 Q80 124 160 140 T320 133 V180 H0Z" fill="#6b472c" />
      <path d="M0 143 Q80 128 160 143 T320 136" fill="none" stroke="#c89660" stroke-width="3" />
      <path d="M160 140 V180 M80 138 Q105 158 130 180 M240 137 Q215 158 190 180" fill="none" stroke="#b98354" stroke-width="2" opacity=".7" />

      @if (day < 1) {
        <!-- Seeds in ploughed soil -->
        <ellipse cx="148" cy="153" rx="6" ry="3.5" fill="#d9b26f" />
        <ellipse cx="172" cy="156" rx="6" ry="3.5" fill="#d9b26f" />
      } @else {
        <!-- Roots underground -->
        <path d="M160 140 Q152 154 143 166 M160 142 Q169 156 178 167 M160 143 V169" fill="none" stroke="#dfc193" stroke-width="2" stroke-linecap="round" opacity=".8" />
        <!-- Side companion field plants -->
        @if (progress > .15) {
          <path [attr.d]="'M62 137 Q60 ' + (135 - 38 * progress) + ' 62 ' + (135 - 48 * progress)" fill="none" [attr.stroke]="stemColor" stroke-width="3" stroke-linecap="round" opacity=".7" />
          <path [attr.d]="'M258 135 Q260 ' + (133 - 38 * progress) + ' 258 ' + (133 - 48 * progress)" fill="none" [attr.stroke]="stemColor" stroke-width="3" stroke-linecap="round" opacity=".7" />
        }
        <!-- Main Stem -->
        <path [attr.d]="stemPath" fill="none" [attr.stroke]="stemColor" stroke-linecap="round" [attr.stroke-width]="day <= 5 ? 3.5 : 6" />
        <!-- Leaves -->
        @for (leaf of leaves; track $index) {
          <ellipse [attr.cx]="leaf.x" [attr.cy]="leaf.y" [attr.rx]="leaf.width" [attr.ry]="leaf.height"
            [attr.transform]="'rotate(' + leaf.rotation + ' ' + leaf.x + ' ' + leaf.y + ')'"
            [attr.fill]="leafColor" />
        }
      }

      @if (stage === 'flowering') {
        <circle cx="160" [attr.cy]="plantTop - 9" r="7.5" fill="#facc15" />
        <circle cx="152" [attr.cy]="plantTop - 8" r="4.5" fill="#fef08a" />
        <circle cx="168" [attr.cy]="plantTop - 8" r="4.5" fill="#fef08a" />
        <circle cx="144" [attr.cy]="plantTop + 14" r="5" fill="#fde047" />
        <circle cx="176" [attr.cy]="plantTop + 18" r="5" fill="#fde047" />
      }

      @if (stage === 'development' || stage === 'maturity' || stage === 'harvest') {
        @if (!isPotato) {
          <ellipse cx="147" [attr.cy]="plantTop + 16" rx="5.5" ry="8.5" [attr.fill]="stage === 'harvest' ? '#eab308' : '#84cc16'" />
          <ellipse cx="173" [attr.cy]="plantTop + 20" rx="5.5" ry="8.5" [attr.fill]="stage === 'harvest' ? '#eab308' : '#84cc16'" />
          <ellipse cx="160" [attr.cy]="plantTop - 2" rx="6" ry="9" [attr.fill]="stage === 'harvest' ? '#ca8a04' : '#65a30d'" />
        }
      }

      @if (isPotato && day / totalDays > .3) {
        <ellipse cx="143" cy="152" rx="13" ry="7.5" fill="#d2a06a" />
        <ellipse cx="174" cy="157" rx="12" ry="6.5" fill="#c48b58" />
        <ellipse cx="159" cy="167" rx="11" ry="5.5" fill="#d7a671" />
      }

      @if (stage === 'harvest') {
        <!-- Cutting / Harvest Sickle Indicator -->
        <g transform="translate(232, 84)">
          <circle cx="24" cy="24" r="21" fill="#ffffff" opacity=".9" />
          <path d="M16 32 L24 24" stroke="#92400e" stroke-width="3.5" stroke-linecap="round" />
          <path d="M23 25 C21 15 30 11 36 16 C31 16 27 19 25 25 Z" fill="#64748b" />
        </g>
      }

      <rect x="12" y="12" width="68" height="24" rx="12" fill="#ffffff" opacity=".9" />
      <text x="46" y="28" text-anchor="middle" fill="#14532d" font-size="11" font-weight="700" font-family="sans-serif">{{ dayLabel }} {{ day }}</text>
    </svg>
  `,
  styleUrl: './crop-growth-illustration.component.css'
})
export class CropGrowthIllustrationComponent {
  @Input() cropName = '';
  @Input() day = 1;
  @Input() totalDays = 90;
  @Input() stage: CropStage = 'emergence';
  @Input() altText = '';
  @Input() dayLabel = 'Day';

  get progress(): number {
    return Math.max(0, Math.min(1, this.day / Math.max(1, this.totalDays)));
  }

  get plantTop(): number {
    return 125 - 86 * this.progress;
  }

  get stemColor(): string {
    if (this.stage === 'harvest') return '#a16207';
    if (this.stage === 'maturity') return '#65a30d';
    return '#15803d';
  }

  get leafColor(): string {
    if (this.stage === 'harvest') return '#ca8a04';
    if (this.stage === 'maturity') return '#84cc16';
    return '#22c55e';
  }

  get stemPath(): string {
    return `M160 140 Q${157 + (this.day % 5)} ${this.plantTop + 40} 160 ${this.plantTop}`;
  }

  get leaves(): Leaf[] {
    const count = this.day < 1 ? 0 : Math.max(2, Math.ceil(this.progress * 9));
    return Array.from({ length: count }, (_, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      const y = 132 - (this.plantTop < 132 ? (132 - this.plantTop) * (index + 1) / (count + 1) : 0);
      const x = 160 + side * (12 + index % 3 * 3);
      return {
        x,
        y,
        rotation: side * (26 + index % 4 * 5),
        width: 9 + this.progress * 4,
        height: 4 + this.progress * 2.5
      };
    });
  }

  get isPotato(): boolean {
    const crop = this.cropName.trim().toLocaleLowerCase();
    return crop.includes('potato') || crop.includes('બટાક') || crop.includes('आलू');
  }
}
