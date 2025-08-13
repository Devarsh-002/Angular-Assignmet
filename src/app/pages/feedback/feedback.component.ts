// src/app/pages/feedback/feedback.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/** Reject values that are only whitespace */
function nonEmpty(control: AbstractControl): ValidationErrors | null {
  const v = (control.value ?? '').toString();
  return v.trim().length ? null : { nonEmpty: true };
}

@Component({
  standalone: true,
  selector: 'app-feedback',
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatCardModule,
    MatSnackBarModule, MatProgressSpinnerModule
  ],
  template: `
    <section class="container">
      <mat-card class="cardish" style="padding: 16px;">
        <h2>Feedback</h2>
        <p class="muted">We'd love to hear your thoughts. All fields are required.</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="grid" autocomplete="on">
          <mat-form-field appearance="outline">
            <mat-label>Name</mat-label>
            <input matInput formControlName="name" placeholder="Jane Doe" autocomplete="name" />
            <mat-error *ngIf="invalid('name','required')">Name is required.</mat-error>
            <mat-error *ngIf="invalid('name','minlength')">At least 2 characters.</mat-error>
            <mat-error *ngIf="invalid('name','nonEmpty')">Please enter something meaningful.</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" placeholder="jane@example.com" autocomplete="email"/>
            <mat-error *ngIf="invalid('email','required')">Email is required.</mat-error>
            <mat-error *ngIf="invalid('email','email')">Enter a valid email.</mat-error>
            <mat-error *ngIf="invalid('email','nonEmpty')">Please enter something meaningful.</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Message</mat-label>
            <textarea matInput rows="6" formControlName="message" placeholder="Your feedback..." autocomplete="off"></textarea>
            <mat-error *ngIf="invalid('message','required')">Message is required.</mat-error>
            <mat-error *ngIf="invalid('message','minlength')">At least 10 characters.</mat-error>
            <mat-error *ngIf="invalid('message','nonEmpty')">Please enter something meaningful.</mat-error>
          </mat-form-field>

          <div class="actions">
            <button mat-raised-button color="primary" type="submit"
                    [disabled]="form.pristine || form.invalid || submitting()">
              <ng-container *ngIf="!submitting(); else loading">
                <mat-icon>send</mat-icon> Submit
              </ng-container>
              <ng-template #loading>
                <mat-progress-spinner mode="indeterminate" diameter="18"></mat-progress-spinner>
              </ng-template>
            </button>
          </div>
        </form>

        <div class="success" *ngIf="submitted()" aria-live="polite">
          ✅ Thanks! Your feedback was received.
        </div>
      </mat-card>
    </section>
  `,
  styles: [`
    .muted { color: var(--mat-sys-on-surface-variant); }
    form.grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-top: 8px; }
    .full { grid-column: 1 / -1; }
    .actions { grid-column: 1 / -1; display:flex; justify-content:flex-end; align-items:center; min-height:40px; }
    .success { margin-top: 12px; color: #0b6b0b; }
    button mat-progress-spinner { margin: 2px 0; } /* align tiny spinner nicely */
  `]
})
export class FeedbackComponent {
  submitting = signal(false);
  submitted  = signal(false);
  private attempted = signal(false);
  form!: FormGroup;

  constructor(private fb: FormBuilder, private snack: MatSnackBar) {
    this.form = this.fb.group({
      name:    ['', [Validators.required, Validators.minLength(2), nonEmpty]],
      email:   ['', [Validators.required, Validators.email, nonEmpty]],
      message: ['', [Validators.required, Validators.minLength(10), nonEmpty]],
    });
  }

  invalid(control: 'name'|'email'|'message', error: string) {
    const c = this.form.get(control);
    return !!c && (c.touched || this.attempted()) && c.hasError(error);
  }

  onSubmit() {
    this.attempted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.submitting.set(true);

    const { name, email, message } = this.form.value as { name: string; email: string; message: string; };
    const payload = {
      id: crypto.randomUUID?.() ?? String(Date.now()),
      name: (name || '').trim(),
      email: (email || '').trim().toLowerCase(),
      message: (message || '').trim(),
      date: new Date().toISOString()
    };

    const feedback = JSON.parse(localStorage.getItem('feedback') || '[]');
    feedback.push(payload);
    localStorage.setItem('feedback', JSON.stringify(feedback));

    this.submitting.set(false);
    this.submitted.set(true);
    this.snack.open('Thanks for your feedback!', 'OK', { duration: 2500 });

    this.form.reset({ name: '', email: '', message: '' });
    this.form.markAsPristine();
    this.attempted.set(false);

    setTimeout(() => this.submitted.set(false), 3000);
  }
}
