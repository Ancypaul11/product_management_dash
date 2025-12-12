import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-product-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule 
  ],
  templateUrl: './product-edit.component.html',
  styleUrl: './product-edit.component.css'
})
export class ProductEditComponent implements OnInit {

  productForm!: FormGroup;
  productId: any;

  categories: any[] = [];
  subcategories: any[] = [];
  categoryTypes: any[] = [];

  manufacturers: any[] = [];

  selectedImagePreview: any = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load product ID from URL
    this.productId = this.route.snapshot.paramMap.get('id');

    this.initForm();
    this.loadCategories();
    this.loadManufacturers();
    this.loadProduct();
  }

  initForm() {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      sku: ['', Validators.required],
      category: ['', Validators.required],
      subcategory: ['', Validators.required],
      category_type: ['', Validators.required],
      image: ['', Validators.required],
      description: ['', Validators.required],
      status: ['Active', Validators.required],
      manufacturer: ['', Validators.required],
      quantity: ['', Validators.required],
      min_order_qty: ['', Validators.required]
    });
  }

  loadCategories() {
    this.categories = JSON.parse(localStorage.getItem('category_data') || '[]');
  }

  loadManufacturers() {
    this.manufacturers = JSON.parse(localStorage.getItem('manufacturers') || '[]');
  }

  loadProduct() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find((p: any) => p.id == this.productId);

    if (!product) {
      alert('Product not found!');
      this.router.navigate(['/product']);
      return;
    }

    // Load subcategories & category types
    this.onCategoryChange(product.category);
    this.onSubcategoryChange(product.subcategory);

    // Patch value into form
    this.productForm.patchValue(product);

    // Load image preview
    this.selectedImagePreview = product.image;
  }

  // Load subcategories based on category
  onCategoryChange(categoryId: number) {
    const selectedCat = this.categories.find(c => c.id == categoryId);

    this.subcategories = selectedCat ? selectedCat.sub_category : [];
    this.categoryTypes = [];
    this.productForm.patchValue({ subcategory: '', category_type: '' });
  }

  // Load category types based on subcategory
  onSubcategoryChange(subId: number) {
    const sub = this.subcategories.find(s => s.id == subId);
    this.categoryTypes = sub ? sub.category_type : [];
    this.productForm.patchValue({ category_type: '' });
  }

  // File upload preview
  onFileSelect(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => (this.selectedImagePreview = reader.result);
    reader.readAsDataURL(file);

    this.productForm.patchValue({ image: this.selectedImagePreview });
  }

  // Open modal
  openManufacturerModal() {
    const modal = new bootstrap.Modal(document.getElementById('manufacturerModal')!);
    modal.show();
  }

  // Save new manufacturer
  saveManufacturer() {
    const name = (document.getElementById('m_name') as HTMLInputElement).value;
    const address = (document.getElementById('m_address') as HTMLInputElement).value;
    const mobile = (document.getElementById('m_mobile') as HTMLInputElement).value;

    if (!name || !address || !mobile) {
      alert('Please fill all fields');
      return;
    }

    if (this.manufacturers.some(m => m.name === name)) {
      alert('Manufacturer already exists');
      return;
    }

    this.manufacturers.push({ name, address, mobile });
    localStorage.setItem('manufacturers', JSON.stringify(this.manufacturers));

    this.productForm.patchValue({ manufacturer: name });

    // Close modal
    const modalEl = document.getElementById('manufacturerModal');
    const modal = bootstrap.Modal.getInstance(modalEl!);
    modal?.hide();
  }

  // Save updated product
  updateProduct() {
    if (this.productForm.invalid) {
      alert('Please fill all required fields');
      return;
    }

    const products = JSON.parse(localStorage.getItem('products') || '[]');

    const index = products.findIndex((p: any) => p.id == this.productId);

    products[index] = {
      ...products[index],
      ...this.productForm.value,
      id: this.productId,
      image: this.selectedImagePreview
    };

    localStorage.setItem('products', JSON.stringify(products));

    alert('Product updated successfully!');
    this.router.navigate(['/product']);
  }
}
