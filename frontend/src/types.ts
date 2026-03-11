export type Reader = {
  id: number;
  full_name: string;
  class_name: string;
  date_of_birth: string;
  gender: string;
  card_expiry_date: string;
};

export type Category = {
  id: number;
  name: string;
  description?: string | null;
};

export type BookTitle = {
  id: number;
  name: string;
  publisher: string;
  page_count: number;
  size: string;
  author: string;
  quantity: number;
  category_id?: number | null;
};

export type BookCopy = {
  barcode: string;
  book_title_id: number;
  status: string;
  availability_status: string;
  import_date: string;
};
