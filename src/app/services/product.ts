import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export interface Product {
  id?: number;
  name: string;
  description: string;
  price: number;
  stock: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private httpClient = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/products';

  getAll() {
    return this.httpClient.get<Product[]>(this.apiUrl);
  }

  create(product: Product) {
    return this.httpClient.post<Product>(this.apiUrl, product);
  }

  update(id: number, product: Product) {
    return this.httpClient.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  delete(id: number) {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
  }
}