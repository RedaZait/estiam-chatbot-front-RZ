import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { CheckInput } from '../../components/check-input/check-input';

@Component({
  selector: 'app-register',
  imports: [MatInputModule, MatButtonModule, FormsModule, ReactiveFormsModule, CheckInput],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  hasUppercaseChar = false;
  hasLowercaseChar = false;
  hasMinimumLength = false;

  formBuilder = inject(FormBuilder);
  httpClient = inject(HttpClient);

  formulaire = this.formBuilder.group({
    pseudo: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmitRegister() {
    console.log('tentative inscription');

    this.formulaire.markAllAsTouched();

    if (
      this.formulaire.valid &&
      this.hasMinimumLength &&
      this.hasLowercaseChar &&
      this.hasUppercaseChar
    ) {
      const body = {
        pseudo: this.formulaire.value.pseudo?.trim(),
        email: this.formulaire.value.email?.trim(),
        password: this.formulaire.value.password,
      };

      this.httpClient
        .post('http://localhost:8080/sign-in', body, {
          responseType: 'text',
        })
        .subscribe({
          next: (reponse) => {
            console.log('Inscription réussie :', reponse);
          },
          error: (error) => {
            console.error('Erreur inscription :', error);
          },
        });
    } else {
      console.log('Formulaire invalide', this.formulaire.value);
    }
  }

  checkPassword() {
    const value = this.formulaire.get('password')?.value || '';

    this.hasMinimumLength = value.length >= 4;
    this.hasLowercaseChar = /[a-z]/.test(value);
    this.hasUppercaseChar = /[A-Z]/.test(value);
  }
}