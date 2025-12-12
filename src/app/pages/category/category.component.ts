import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CategoryService } from './service/category.service';
import { Category } from './models/category.model';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

// Bootstrap Modal import
declare var window: any;

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    MatButtonModule,
  ],
  selector: 'app-category',
  templateUrl: './category.component.html',
})
export class CategoryComponent implements OnInit {

form!: FormGroup;
categories: Category[] = [];
editMode = false;
editTarget: any = null;
editLevel = ''; // category / subcategory / type
parentRef: any = null;
subRef: any = null;
selectedItem: any = null;

  editForm!: FormGroup;
  editModal: any;

  constructor(private fb: FormBuilder, private catService: CategoryService) {}

  ngOnInit() {
    this.categories = this.catService.getAllCategories();

    this.form = this.fb.group({
      mode: ['parent'],             // parent | child | type
      category: [''],
      subCategory: [''],
      name: [''],
      type: ['product'],
      status: ['Active'],
      company_id: [1]
    });

    this.editForm = this.fb.group({
      name: ['']
    });

    // Initialize modal
    this.editModal = new window.bootstrap.Modal(
      document.getElementById('editModal')
    );
  }

  // GET PARENT CATEGORY OBJECT
  get selectedParent() {
    return this.categories.find(c => c.id == this.form.value.category);
  }

  // GET SUBCATEGORY OBJECT
  get selectedSubCategory() {
    return this.selectedParent?.sub_category.find(
      s => s.id == this.form.value.subCategory
    );
  }

  submit() {
    const f = this.form.value;

    // ADD PARENT CATEGORY
    if (f.mode === 'parent') {
      this.categories.push({
        id: Date.now(),
        name: f.name,
        type: f.type,
        status: f.status,
        company_id: f.company_id,
        sub_category: []
      });
    }

    // ADD SUBCATEGORY
    else if (f.mode === 'child') {
      const parent = this.selectedParent;
      if (!parent) return;

      parent.sub_category.push({
        id: Date.now(),
        name: f.name,
        type: f.type,
        status: f.status,
        company_id: f.company_id,
        category_id: parent.id,
        category_type: []
      });
    }

    // ADD CATEGORY TYPE
    else if (f.mode === 'type') {
      const parent = this.selectedParent;
      const sub = this.selectedSubCategory;
      if (!parent || !sub) return;

      sub.category_type.push({
        id: Date.now(),
        name: f.name,
        type: f.type,
        status: f.status,
        company_id: f.company_id,
        category_id: parent.id,
        sub_category_id: sub.id
      });
    }

    this.catService.saveCategories(this.categories);

    alert("Saved!");

    this.form.reset({
      mode: 'parent',
      type: 'product',
      status: 'Active',
      company_id: 1
    });
  }

 edit(item: any) {
    this.selectedItem = item;
    this.editForm.patchValue({ name: item.name });
    this.editModal.show();
  }

  // SAVE EDIT
  saveEdit() {
    this.selectedItem.name = this.editForm.value.name;
    localStorage.setItem('category_data', JSON.stringify(this.categories));

    this.editModal.hide();
  }

deleteCategory(categoryId: number) {
  if (!confirm("Are you sure you want to delete this Category?")) return;

  this.categories = this.categories.filter(c => c.id !== categoryId);

  localStorage.setItem('categories', JSON.stringify(this.categories));
}


deleteSubCategory(categoryId: number, subId: number) {
  if (!confirm("Delete this Subcategory?")) return;

  const category = this.categories.find(c => c.id === categoryId);
  if (!category) return;

  category.sub_category = category.sub_category.filter(s => s.id !== subId);

  localStorage.setItem('categories', JSON.stringify(this.categories));
}


deleteCategoryType(categoryId: number, subId: number, typeId: number) {

  if (!confirm("Delete this Category Type?")) return;

  const category = this.categories.find(c => c.id === categoryId);
  if (!category) return;

  const sub = category.sub_category.find(s => s.id === subId);
  if (!sub) return;

  sub.category_type = sub.category_type.filter(t => t.id !== typeId);

  localStorage.setItem('categories', JSON.stringify(this.categories));
}




}
