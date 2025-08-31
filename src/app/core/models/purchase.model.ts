export interface Purchase {
  id: number;
  customer: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  movie: {
    id: number;
    title: string;
    price: number;
    posterUrl?: string;
  };
  quantity: number;
  totalAmount: number;
  status: PurchaseStatus;
  paymentMethod: PaymentMethod;
  paymentDetails: {
    name: string;
    last4: string;
    transactionId?: string;
  };
  paymentNote?: string;
  purchaseDate: string;
  createdAt: string;
}

export interface PurchaseRequest {
  movieId: string;
  quantity: number;
  payment: {
    method: PaymentMethod;
    name: string;
    last4: string;
  };
}

export interface PaginatedPurchases {
  content: Purchase[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export enum PurchaseStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED'
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  PAYPAL = 'PAYPAL',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CASH = 'CASH'
}

export const PAYMENT_METHODS = [
  { value: PaymentMethod.CREDIT_CARD, label: 'Tarjeta de Crédito', icon: 'credit_card' },
  { value: PaymentMethod.DEBIT_CARD, label: 'Tarjeta de Débito', icon: 'credit_card' },
  { value: PaymentMethod.PAYPAL, label: 'PayPal', icon: 'payment' },
  { value: PaymentMethod.BANK_TRANSFER, label: 'Transferencia Bancaria', icon: 'account_balance' },
  { value: PaymentMethod.CASH, label: 'Efectivo', icon: 'attach_money' }
];

export const PURCHASE_STATUS_COLORS = {
  [PurchaseStatus.PENDING]: '#ff9800',
  [PurchaseStatus.CONFIRMED]: '#2196f3',
  [PurchaseStatus.COMPLETED]: '#4caf50',
  [PurchaseStatus.CANCELLED]: '#f44336',
  [PurchaseStatus.REFUNDED]: '#9e9e9e'
};
