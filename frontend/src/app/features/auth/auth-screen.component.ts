import { Component, OnInit, inject, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { LucideArrowRight, LucideLeaf, LucideLockKeyhole, LucidePhone, LucideSprout } from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { LanguageCode, LanguageService } from '../../core/i18n/language.service';
import { FarmerLocation, FarmerLocationFieldsComponent } from './farmer-location-fields.component';

@Component({
  selector: 'app-auth-screen',
  imports: [
    FormsModule,
    FarmerLocationFieldsComponent,
    LucideArrowRight,
    LucideLeaf,
    LucideLockKeyhole,
    LucidePhone,
    LucideSprout
  ],
  templateUrl: './auth-screen.component.html',
  styleUrl: './auth-screen.component.css'
})
export class AuthScreenComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly language = inject(LanguageService);
  protected readonly authenticated = output<void>();
  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly loading = signal(false);
  protected readonly slowWakeup = signal(false);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.auth.warmUpServer();
  }
  protected readonly showPassword = signal(false);
  protected readonly forgotOpen = signal(false);
  protected readonly forgotMobile = signal('');
  protected readonly forgotSent = signal(false);
  protected readonly languageTouched = signal(false);
  protected readonly selectedLanguage = signal<LanguageCode>(this.language.language());
  protected readonly locationDraft = signal<FarmerLocation>({
    state: 'Gujarat',
    district: '',
    taluka: '',
    village: ''
  });
  protected aiNoticeAccepted = false;

  protected draft = {
    fullName: '',
    mobileNumber: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  protected t(key: string): string {
    return this.language.translate(key);
  }

  protected async selectLanguage(language: LanguageCode): Promise<void> {
    this.selectedLanguage.set(language);
    this.languageTouched.set(true);
    await this.language.setLanguage(language);
  }

  protected setMode(nextMode: 'login' | 'register'): void {
    if (this.mode() === nextMode) return;
    this.mode.set(nextMode);
    this.error.set('');
    this.forgotOpen.set(false);
    this.aiNoticeAccepted = false;
  }

  protected toggleMode(): void {
    this.setMode(this.mode() === 'login' ? 'register' : 'login');
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update(visible => !visible);
  }

  protected passwordsMismatch(): boolean {
    return this.mode() === 'register'
      && !!this.draft.confirmPassword
      && this.draft.password !== this.draft.confirmPassword;
  }

  protected toggleForgotPassword(): void {
    this.forgotOpen.update(v => !v);
    this.forgotSent.set(false);
    this.forgotMobile.set(this.draft.mobileNumber);
  }

  protected submitForgotPassword(): void {
    if (!/^[6-9][0-9]{9}$/.test(this.forgotMobile().trim())) return;
    this.forgotSent.set(true);
  }

  protected submit(form: NgForm): void {
    if (form.invalid || this.loading()) return;
    if (this.mode() === 'register' && this.draft.password !== this.draft.confirmPassword) {
      this.error.set(this.t('auth.passwordMismatch'));
      return;
    }
    this.loading.set(true);
    this.slowWakeup.set(false);
    this.error.set('');
    const wakeupTimer = setTimeout(() => {
      if (this.loading()) {
        this.slowWakeup.set(true);
      }
    }, 4000);
    const { confirmPassword: _confirm, ...registerFields } = this.draft;
    const request = this.mode() === 'login'
      ? this.auth.login(this.draft.mobileNumber, this.draft.password,
          this.languageTouched() ? this.selectedLanguage() : undefined)
      : this.auth.register({
          ...registerFields,
          ...this.locationDraft(),
          language: this.selectedLanguage()
        });

    request.subscribe({
      next: () => {
        clearTimeout(wakeupTimer);
        this.slowWakeup.set(false);
        this.loading.set(false);
        this.authenticated.emit();
      },
      error: response => {
        clearTimeout(wakeupTimer);
        this.slowWakeup.set(false);
        this.loading.set(false);
        this.error.set(response.status === 401
          ? this.t('auth.invalidCredentials')
          : response?.status === 0 || response?.name === 'TimeoutError'
            ? this.t('auth.serverUnavailable')
            : response.error?.detail ?? this.t('auth.requestFailed'));
      }
    });
  }
}