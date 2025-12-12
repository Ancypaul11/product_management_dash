import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import * as bootstrap from 'bootstrap';
import { RouterLink } from "@angular/router";

type CategoryType = { id: number; name: string; [k: string]: any };
type SubCategory = { id: number; name: string; category_type?: CategoryType[]; [k: string]: any };
type Category = { id: number; name: string; sub_category?: SubCategory[]; [k: string]: any };
type Manufacturer = { name: string; address: string; mobile: string };

@Component({
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterLink
  ],
  selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.css']
})
export class ProductComponent implements OnInit {
  productForm!: FormGroup;
  manufacturerForm!: FormGroup;

  categories: Category[] = [];
  filteredSubcategories: SubCategory[] = [];
  filteredTypes: CategoryType[] = [];

  manufacturers: Manufacturer[] = [];
  products: any[] = [];

  uploadedImageName: string | null = null; // original filename (for UX)

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadManufacturers();
    this.loadProducts();
    this.initForms();
  }

  // ---------- initialization ----------
  initForms() {
    // product form
    this.productForm = this.fb.group({
      id: Date.now(),
      productName: ['', Validators.required],
      productSKU: ['', [Validators.required, Validators.pattern('^[A-Z0-9_-]+$')]],
      category: ['', Validators.required],
      subcategory: ['', Validators.required],
      categoryType: ['', Validators.required],
      productImage: [null, Validators.required], // will hold base64 string
      status: ['Active', Validators.required],
      description: ['', Validators.required],
      manufacturer: ['', Validators.required],
      quantity: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      minOrderQuantity: ['', [Validators.required, Validators.pattern('^[0-9]+$')]]
    });

    // when category changes -> update subcategories
    this.productForm.get('category')?.valueChanges.subscribe(catId => {
      // convert to number safely
      const id = typeof catId === 'number' ? catId : +catId;
      const selected = this.categories.find(c => c.id === id);
      this.filteredSubcategories = selected?.sub_category || [];
      // reset downstream selects
      this.productForm.get('subcategory')?.reset();
      this.filteredTypes = [];
      this.productForm.get('categoryType')?.reset();
    });

    // when subcategory changes -> update types
    this.productForm.get('subcategory')?.valueChanges.subscribe(subId => {
      const id = typeof subId === 'number' ? subId : +subId;
      const selected = this.filteredSubcategories.find(s => s.id === id);
      this.filteredTypes = selected?.category_type || [];
      this.productForm.get('categoryType')?.reset();
    });

    // manufacturer modal form
    this.manufacturerForm = this.fb.group({
      name: ['', Validators.required],
      address: ['', Validators.required],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{7,15}$')]]
    });
  }

  // ---------- localStorage loaders ----------
  loadCategories() {
    const raw = localStorage.getItem('category_data');
    if (!raw) {
      this.categories = [];
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      // support both: raw = [{...}]  OR  raw = { category: [...] }
      if (Array.isArray(parsed)) this.categories = parsed;
      else if (parsed && Array.isArray(parsed.category)) this.categories = parsed.category;
      else this.categories = [];
    } catch (e) {
      console.error('Failed to parse category_data from localStorage', e);
      this.categories = [];
    }
  }

  loadManufacturers() {
    const raw = localStorage.getItem('manufacturers');
    this.manufacturers = raw ? JSON.parse(raw) : [];
  }

  loadProducts() {
    const raw = localStorage.getItem('products');
    this.products = raw ? JSON.parse(raw) : [];
  }

  // ---------- manufacturer modal handling ----------
  openManufacturerModal() {
    const el = document.getElementById('manufacturerModal');
    if (!el) return;
    // if instance exists use it, else create new
    let modal = bootstrap.Modal.getInstance(el);
    if (!modal) modal = new bootstrap.Modal(el);
    modal.show();
  }

  closeManufacturerModal() {
    const el = document.getElementById('manufacturerModal');
    if (!el) return;
    const modal = bootstrap.Modal.getInstance(el) || new bootstrap.Modal(el);
    modal.hide();
  }

  saveManufacturer() {
    if (this.manufacturerForm.invalid) {
      this.manufacturerForm.markAllAsTouched();
      return;
    }
    const payload: Manufacturer = this.manufacturerForm.value;
    // duplicate check by name (case-insensitive)
    const exists = this.manufacturers.find(m => m.name.trim().toLowerCase() === payload.name.trim().toLowerCase());
    if (exists) {
      alert('Manufacturer with that name already exists');
      return;
    }
    this.manufacturers.push(payload);
    localStorage.setItem('manufacturers', JSON.stringify(this.manufacturers));
    this.manufacturerForm.reset();
    this.closeManufacturerModal();

    // update productForm manufacturer control if empty (UX)
    // (optional) set to newly created
    this.productForm.patchValue({ manufacturer: payload.name });
  }

  // ---------- image handling ----------
  async onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    this.uploadedImageName = file.name;
    try {
      const base64 = await this.readFileAsBase64(file);
      // store base64 in form control so product is persistable
      this.productForm.patchValue({ productImage: base64 });
    } catch (err) {
      console.error('Image read failed', err);
    }
  }

  private readFileAsBase64(file: File): Promise<string> {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result as string);
      fr.onerror = () => rej(fr.error);
      fr.readAsDataURL(file);
    });
  }

  // ---------- submit product ----------
  submit() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    const raw = this.productForm.value;

    // coerce numeric IDs
    const product = {
      id: raw.id,
      productName: raw.productName,
      productSKU: raw.productSKU,
      category_id: +raw.category,
      sub_category_id: +raw.subcategory,
      category_type_id: +raw.categoryType,
      productImage: raw.productImage, // base64
      productImageName: this.uploadedImageName,
      status: raw.status,
      description: raw.description,
      manufacturer: raw.manufacturer,
      quantity: +raw.quantity,
      minOrderQuantity: +raw.minOrderQuantity,
      createdAt: new Date().toISOString()
    };

    // duplicate productName or SKU check (optional)
    const dup = this.products.find(p => p.productName.trim().toLowerCase() === product.productName.trim().toLowerCase() || p.productSKU === product.productSKU);
    if (dup) {
      alert('Product with same name or SKU already exists');
      return;
    }

    this.products.push(product);
    localStorage.setItem('products', JSON.stringify(this.products));
    alert('Product saved');

    // reset form + UI
    this.productForm.reset({ status: 'Active' });
    this.uploadedImageName = null;
    this.filteredSubcategories = [];
    this.filteredTypes = [];
  }

  // ---------- product list helpers ----------
  deleteProduct(index: number) {
    if (!confirm('Delete this product?')) return;
    this.products.splice(index, 1);
    localStorage.setItem('products', JSON.stringify(this.products));
  }

  // helper to show small preview in table
  getImagePreview(base64?: string) {
    return base64 ? base64 : null;
  }
}
