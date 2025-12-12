export interface Category {
  id: number;
  type: string;
  name: string;
  status: string;
  company_id: number;
  sub_category: SubCategory[];
}

export interface SubCategory {
  id: number;
  type: string;
  name: string;
  status: string;
  category_id: number;
  company_id: number;
  category_type: CategoryType[];
}

export interface CategoryType {
  id: number;
  type: string;
  name: string;
  status: string;
  category_id: any;
  sub_category_id: number;
  company_id: number;
}
