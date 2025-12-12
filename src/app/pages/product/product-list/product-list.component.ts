import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from "@angular/router";

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent implements OnInit {

  products: any[] = [];
  categories: any[] = [];
  searchText = '';
  selectedProduct: any = null;  // for modal

  constructor(private router: Router) {}


  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.products = JSON.parse(localStorage.getItem('products') || '[]');
    this.categories = JSON.parse(localStorage.getItem('categories') || '[]');
  }

  getCategoryName(id: number) {
    return this.categories.find(c => c.id === id)?.name || '-';
  }

  getSubCategoryName(catId: number, subId: number) {
    const category = this.categories.find(c => c.id === catId);
    return category?.sub_category?.find((sc: any) => sc.id === subId)?.name || '-';
  }

  searchProducts() {
    if (!this.searchText.trim()) return this.products;

    return this.products.filter(p =>
      p.productName.toLowerCase().includes(this.searchText.toLowerCase()) ||
      p.productSKU.includes(this.searchText)
    );
  }

  editProduct(id: number) {
    console.log('Editing product with ID:', id);
  this.router.navigate(['edit', id]);
}


  openView(product: any) {
    this.selectedProduct = product;
  }

  closeModal() {
    this.selectedProduct = null;
  }
}
