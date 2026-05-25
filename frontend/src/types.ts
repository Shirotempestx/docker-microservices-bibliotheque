export type UserRole = "student" | "admin";

export type User = {
  id: string;
  username: string;
  role: UserRole;
};

export type Book = {
  _id: string;
  title: string;
  author: string;
  isAvailable: boolean;
};

export type Loan = {
  _id: string;
  studentId: string;
  bookId: string;
  borrowDate: string;
  returnDate: string | null;
};
