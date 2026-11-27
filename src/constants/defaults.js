export const DEFAULT_TRIP_SETTINGS = {
  tripName: 'Delhi Trip',
  destination: 'Delhi, India',
  openingBalance: 0,
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
};

export const DEFAULT_RECEIPT_CATEGORIES = [
  'Budget Added',
  'Salary / Personal Funds',
  'Family Contribution',
  'Refund',
  'Other Receipt',
];

export const DEFAULT_PAYMENT_CATEGORIES = [
  'Hotel / Accommodation',
  'Flight / Train / Bus',
  'Local Transportation',
  'Food',
  'Shopping',
  'Tourist Attractions',
  'Medical',
  'SIM / Internet',
  'Miscellaneous',
  'Other',
];

export const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'Other',
];

export const CATEGORY_COLORS = [
  '#4f46e5', // Indigo
  '#0ea5e9', // Sky
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#f97316', // Orange
  '#64748b', // Slate
];

export const PAYMENT_METHOD_COLORS = {
  Cash: '#10b981',
  UPI: '#4f46e5',
  'Debit Card': '#0ea5e9',
  'Credit Card': '#8b5cf6',
  'Bank Transfer': '#f59e0b',
  Other: '#64748b',
};

export const SUPPORTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export const SUPPORTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
export const MAX_RECEIPT_FILE_SIZE = 10 * 1024 * 1024; // 10MB
