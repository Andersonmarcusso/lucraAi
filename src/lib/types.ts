
export type Tab = 'shift' | 'finance' | 'goals' | 'reports' | 'profile';

export type ExpenseCategory = 'fuel' | 'maintenance' | 'food' | 'rental' | 'insurance_tax' | 'other';

export type FuelType = 'gasoline_alcohol' | 'gnv' | 'electric';

export type EarningSource = 'uber' | '99' | 'indrive' | 'particular' | 'other';

export interface Earning {
    id: string;
    date: string; // ISO String
    amount: number;
    description?: string;
    source: EarningSource;
    races?: number;
}

export interface Expense {
    id: string;
    date: string; // ISO String
    category: ExpenseCategory;
    amount: number;
    description: string;
    notes?: string;
    odometer?: number;
    isFullTank?: boolean;
    // Fuel-specific fields
    liters?: number;
    // Rental-specific fields
    rentalStartDate?: string;
    rentalEndDate?: string;
}

export type Transaction = (Earning & { type: 'earning' }) | (Expense & { type: 'expense' });

export interface Shift {
  id: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  duration: number; // in seconds
  initialKm: number;
  finalKm: number;
  distance: number;
}

export type MaintenanceType = 'oil_change' | 'tire_rotation';

export interface MaintenanceReminder {
  id: string;
  type: MaintenanceType;
  name: string; // Custom name, e.g., "Troca de Óleo do Motor"
  lastKm: number;
  lastDate: string; // ISO String
  intervalKm: number;
  intervalMonths: number;
}

export interface Vehicle {
  id: string;
  model: string;
  plate: string;
  isCurrent: boolean;
  currentKm: number;
  averageConsumption?: number; // km/L
  consumptionCalculationMethod?: 'full_tank' | 'partial' | 'none';
}

export interface GoalTargets {
  earnings: number;
  mileage: number;
  hours: number;
}

export interface Goals {
  daily: GoalTargets;
  weekly: GoalTargets;
  monthly: GoalTargets;
}

export const defaultGoals: Goals = {
  daily: { earnings: 200, mileage: 150, hours: 8 },
  weekly: { earnings: 1200, mileage: 1000, hours: 40 },
  monthly: { earnings: 5000, mileage: 4000, hours: 160 },
};

export interface Suggestion {
  id: string;
  text: string;
  createdAt: string; // ISO String
  userId: string;
  userName: string;
  userEmail: string;
}

export type SupportTicketStatus = 'new' | 'in_progress' | 'closed';

export interface SupportTicket {
    id: string;
    subject: string;
    message: string;
    status: SupportTicketStatus;
    createdAt: string; // ISO String
    userId: string;
    userName: string;
    userEmail: string;
}

export interface LegalTexts {
  privacyPolicy: string;
  termsOfService: string;
}

export interface Profile {
  id?: string; // Not stored in Firestore, added on client
  name: string;
  nickname?: string;
  email: string;
  phone: string;
  cityState: string;
  dob?: string | null; // ISO String or null
  createdAt?: string; // ISO String
  vehicles: Vehicle[];
  goals?: Goals;
  role?: 'admin' | 'user';
  profileComplete?: boolean;
  howHeard?: string;
}
