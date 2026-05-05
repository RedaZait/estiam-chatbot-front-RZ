import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product, ProductService } from '../services/product';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-products',
  imports: [FormsModule, ReactiveFormsModule, MatButtonModule, MatInputModule],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products implements OnInit {
  private productService = inject(ProductService);
  private formBuilder = inject(FormBuilder);

  products: Product[] = [];
  selectedProductId: number | null = null;

  loading = false;
  errorMessage = '';
  successMessage = '';

  formulaire = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    description: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getAll().subscribe({
      next: (products: Product[]) => {
        this.products = products;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement produits :', error);
        this.errorMessage = 'Impossible de charger les produits.';
        this.loading = false;
      },
    });
  }

  onSubmitProduct(): void {
    this.formulaire.markAllAsTouched();
    this.errorMessage = '';
    this.successMessage = '';

    if (this.formulaire.invalid) {
      this.errorMessage = 'Formulaire invalide.';
      return;
    }

    const formValue = this.formulaire.getRawValue();

    const product: Product = {
      name: formValue.name.trim(),
      description: formValue.description.trim(),
      price: Number(formValue.price),
      stock: Number(formValue.stock),
    };

    if (this.selectedProductId !== null) {
      this.productService.update(this.selectedProductId, product).subscribe({
        next: () => {
          this.successMessage = 'Produit modifié avec succès.';
          this.resetForm();
          this.loadProducts();
        },
        error: (error) => {
          console.error('Erreur modification produit :', error);
          this.errorMessage = 'Erreur lors de la modification du produit.';
        },
      });

      return;
    }

    this.productService.create(product).subscribe({
      next: () => {
        this.successMessage = 'Produit ajouté avec succès.';
        this.resetForm();
        this.loadProducts();
      },
      error: (error) => {
        console.error('Erreur ajout produit :', error);
        this.errorMessage = 'Erreur lors de l’ajout du produit.';
      },
    });
  }

  editProduct(product: Product): void {
    if (product.id === undefined || product.id === null) {
      return;
    }

    this.selectedProductId = product.id;

    this.formulaire.setValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
    });

    this.successMessage = '';
    this.errorMessage = '';
  }

  deleteProduct(product: Product): void {
    if (product.id === undefined || product.id === null) {
      return;
    }

    const confirmed = confirm(`Supprimer le produit "${product.name}" ?`);

    if (!confirmed) {
      return;
    }

    this.productService.delete(product.id).subscribe({
      next: () => {
        this.successMessage = 'Produit supprimé avec succès.';

        if (this.selectedProductId === product.id) {
          this.resetForm();
        }

        this.loadProducts();
      },
      error: (error) => {
        console.error('Erreur suppression produit :', error);
        this.errorMessage = 'Erreur lors de la suppression du produit.';
      },
    });
  }

  resetForm(): void {
    this.selectedProductId = null;

    this.formulaire.reset({
      name: '',
      description: '',
      price: 0,
      stock: 0,
    });
  }
}