import { Routes } from '@angular/router';
import { CategoryComponent } from './pages/category/category.component';
import { ProductEditComponent } from './pages/product/product-edit/product-edit.component';
import { ProductListComponent } from './pages/product/product-list/product-list.component';
import { ProductComponent } from './pages/product/product.component';


export const routes: Routes = [
    {
      path: '',
      redirectTo: 'list',
      pathMatch: 'full'
    },
    {
      path: 'category',
      component: CategoryComponent
    },
    {
      path: 'product',
      component: ProductComponent
    },
    {
      path: 'edit/:id',
      component: ProductEditComponent
    },
    {
      path: 'list',
      component: ProductListComponent
    },
  ];
