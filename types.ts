
export enum OrderType {
  URGENT = 'Urgente',
  STOCK = 'Stock',
  NR = 'NR'
}

export enum OrderStatus {
  PENDING = 'Pendiente',
  PROCESSED = 'Procesado',
  ORDERED_FABRIC = 'Pedido a Fábrica',
  RECEIVED = 'Recepcionado' // Significa que TODAS las piezas han llegado
}

export enum ItemStatus {
  PENDING = 'Pendiente',
  RECEIVED = 'Recibido'
}

export enum StockStatus {
  IN_STOCK = 'En Stock',
  ORDERED = 'Pedido'
}

export enum Availability {
  AVAILABLE = 'Disponible en Fábrica',
  PENDING = 'Pendiente de Fabricación'
}

export interface OrderItem {
  id: string;
  reference: string;
  description?: string;
  photo?: string; // Foto original del taller
  status: ItemStatus;
  receivedAt?: number;
  deliveryPhoto?: string; // Foto de recepción de recambios
}

export interface Order {
  id: string;
  licensePlate: string;
  type: OrderType;
  status: OrderStatus;
  createdAt: number;
  requiredDate?: string; 
  archived?: boolean;
  items: OrderItem[];
  
  // Processing info (Admin)
  stockStatus?: StockStatus;
  availability?: Availability;
  estimatedDate?: string;
  processedAt?: number;
  orderNumber?: string;
  orderNumber2?: string; // Segundo número de pedido
  orderPhoto?: string;   // Foto del pedido/albarán de compra
}

export type UserRole = 'USER' | 'ADMIN';
