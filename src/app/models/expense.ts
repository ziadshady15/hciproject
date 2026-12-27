export interface Expense { //let other import
  id?: string; //optional for new exp
  title: string;
  amount: number;
  category: string;
  date: string;
  recurring: boolean;
}

//Lab 3 Interfaces and data types