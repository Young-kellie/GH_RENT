export type Currency = 'KES' | 'NGN' | 'GHS' | 'ZAR' | 'USD';

export interface Property {
  id: string;
  name: string;
  city: string;
  country: string;
  image: string;
  totalUnits: number;
  occupiedUnits: number;
  currency: Currency;
  baseRent: number;
  address: string;
  amenities: string[];

  // Identity & Ownership Verification
  verificationIdType?: 'Driver License' | 'Passport' | 'National ID' | 'None';
  verificationIdNumber?: string;
  proofOfOwnershipType?: 'Property Deed' | 'Tax Bill' | 'Utility Bill' | 'None';
  proofOfOwnershipFile?: string; // name or text reference of verified file
  businessLicense?: string; // business registration number

  // Legal Disclosures & Compliance
  leadPaintDisclosure?: boolean; // built before 1978 disclosure
  epcRating?: string; // Energy Performance Certificate rating (A-G)
  safetyCertificates?: string[]; // list of safety compliance: e.g. "Gas Safety", "Electrical Safety", "Smoke Alarm"

  // Media & Virtual Assets
  photosCount?: number; // minimum 10 interior/exterior
  videoTourUrl?: string; // walkthrough youtube/video link
  virtualTourUrl?: string; // 3D virtual tour file/url

  // Tenant Screening Requirements
  minCreditScore?: number;
  incomeMultiplier?: number; // monthly income multiplier, e.g. 3
  customScreeningQuestions?: string[]; // tailored questions for employers, references, guarantors

  // Detailed Policy & Amenity Add-Ons
  petPolicy?: {
    allowed: boolean;
    deposit?: number;
    weightLimit?: number;
    monthlyPetRent?: number;
    policyText?: string;
  };
  utilityAllocations?: {
    waterCovered: boolean;
    gasCovered: boolean;
    trashCovered: boolean;
    electricityCovered: boolean;
  };
  parkingStorage?: {
    assignedParking: boolean;
    garageFees?: number;
    storageLocker: boolean;
  };
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  unitNumber: string;
  status: 'Active' | 'Pending' | 'Past';
  rentAmount: number;
  leaseStart: string;
  leaseEnd: string;
  balance: number;
}

export interface Payment {
  id: string;
  tenantId: string;
  propertyId: string;
  tenantName: string;
  propertyName: string;
  amount: number;
  currency: Currency;
  status: 'Success' | 'Pending' | 'Failed';
  method: 'M-Pesa' | 'MTN MoMo' | 'Orange Money' | 'Card (Paystack)' | 'Bank Transfer (Flutterwave)';
  reference: string;
  date: string;
  rentMonth: string;
}

export interface ScreeningReport {
  score: number; // 0 - 100
  verifiedIncome: number;
  rentToIncomeRatio: number; // percentage
  riskTier: 'Low' | 'Medium' | 'High';
  incomeStatus: 'Verified' | 'Unverified' | 'Discrepancy';
  fraudCheckFlags: {
    documentAltered: boolean;
    suspiciousTransactions: boolean;
    incomeMatchesClaim: boolean;
  };
  riskFactors: string[];
  recommendations: string;
  extractedDetails: {
    employer: string;
    statementPeriod: string;
    averageMonthlyCredits: number;
  };
}

export interface Application {
  id: string;
  propertyId: string;
  propertyName: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  desiredRent: number;
  monthlyIncome: number;
  employmentStatus: string;
  proofOfIncomeType: 'Bank Statement' | 'Pay Slip' | 'Mobile Money Log';
  proofOfIncomeText: string; // Base64 or typed statement summary for screening
  screeningStatus: 'Pending' | 'Screening' | 'Screened' | 'Approved' | 'Declined';
  screeningReport?: ScreeningReport;
  dateSubmitted: string;
}

export interface MaintenanceRequest {
  id: string;
  propertyId: string;
  propertyName: string;
  tenantId: string;
  tenantName: string;
  unitNumber: string;
  issue: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Resolved';
  date: string;
}
