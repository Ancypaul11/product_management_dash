import { Injectable } from '@angular/core';
import { Category } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {

  private LS_KEY = 'category_data';

  getAllCategories(): Category[] {
    const data = localStorage.getItem(this.LS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveCategories(categories: Category[]) {
    localStorage.setItem(this.LS_KEY, JSON.stringify(categories));
  }
}
