import { Property, Tenant, Payment, Application, MaintenanceRequest } from './types';

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'prop-1',
    name: 'Kilimani Palms Heights',
    city: 'Nairobi',
    country: 'Kenya',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    totalUnits: 12,
    occupiedUnits: 10,
    currency: 'KES',
    baseRent: 55000,
    address: 'Chania Avenue, Kilimani, Nairobi',
    amenities: ['Borehole Water Backup', 'Solar Heating', '24/7 Security Askari', 'High-speed Fiber'],
    
    verificationIdType: 'Passport',
    verificationIdNumber: 'KE-PP-49204A',
    proofOfOwnershipType: 'Property Deed',
    proofOfOwnershipFile: 'kilimani_deeds_certified_2024.pdf',
    businessLicense: 'NRB-HOUSING-771928-B',
    
    leadPaintDisclosure: true,
    epcRating: 'A',
    safetyCertificates: ['Fire Safety Audit', 'Elevator Integrity Clearance', 'Smoke Alarm Compliance'],
    
    photosCount: 14,
    videoTourUrl: 'https://youtube.com/watch?v=mock-tour-kilimani',
    virtualTourUrl: 'https://my.matterport.com/show/?m=mock-kilimani-heights',
    
    minCreditScore: 680,
    incomeMultiplier: 3,
    customScreeningQuestions: ['Current employer contact info', 'Reason for moving from previous house', 'Name and contact of 1 referee'],
    
    petPolicy: {
      allowed: true,
      deposit: 15000,
      weightLimit: 12,
      monthlyPetRent: 1500,
      policyText: 'Dogs and cats under 12kg allowed with active vaccination records.'
    },
    utilityAllocations: {
      waterCovered: true,
      gasCovered: false,
      trashCovered: true,
      electricityCovered: false
    },
    parkingStorage: {
      assignedParking: true,
      garageFees: 2000,
      storageLocker: true
    }
  },
  {
    id: 'prop-2',
    name: 'Yaba Tech Hub Apartments',
    city: 'Lagos',
    country: 'Nigeria',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
    totalUnits: 20,
    occupiedUnits: 16,
    currency: 'NGN',
    baseRent: 350000,
    address: 'Herbert Macaulay Way, Yaba, Lagos',
    amenities: ['Shared Diesel Generator', 'CCTV Security', 'Prepaid Electricity Meter', 'Water Treatment Plant'],
    
    verificationIdType: 'National ID',
    verificationIdNumber: 'NIN-58291048291',
    proofOfOwnershipType: 'Property Deed',
    proofOfOwnershipFile: 'yaba_land_deed_c_of_o.pdf',
    businessLicense: 'Lagos-RC-88203-A',
    
    leadPaintDisclosure: false,
    epcRating: 'B',
    safetyCertificates: ['Electrical Safety Certificate', 'Gas Pipeline Verification'],
    
    photosCount: 11,
    videoTourUrl: 'https://youtube.com/watch?v=mock-tour-yaba',
    virtualTourUrl: 'https://my.matterport.com/show/?m=mock-yaba-hub',
    
    minCreditScore: 650,
    incomeMultiplier: 2.5,
    customScreeningQuestions: ['Verify corporate email', 'Duration of current employment', 'Previous landlord recommendation'],
    
    petPolicy: {
      allowed: false,
      policyText: 'Strictly no pets allowed in corporate units.'
    },
    utilityAllocations: {
      waterCovered: true,
      gasCovered: true,
      trashCovered: true,
      electricityCovered: false
    },
    parkingStorage: {
      assignedParking: true,
      garageFees: 0,
      storageLocker: false
    }
  },
  {
    id: 'prop-3',
    name: 'Cantonments Executive Suites',
    city: 'Accra',
    country: 'Ghana',
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    totalUnits: 8,
    occupiedUnits: 6,
    currency: 'GHS',
    baseRent: 6500,
    address: 'Rangoon Avenue, Cantonments, Accra',
    amenities: ['Swimming Pool', 'Standby Silent Generator', 'Water Reservoir Tanks', 'Gym'],
    
    verificationIdType: 'Passport',
    verificationIdNumber: 'GH-PASS-99201B',
    proofOfOwnershipType: 'Tax Bill',
    proofOfOwnershipFile: 'gra_property_tax_compliance.pdf',
    businessLicense: 'ACCRA-LLC-29302-K',
    
    leadPaintDisclosure: true,
    epcRating: 'A',
    safetyCertificates: ['Full Hazard & structural certification', 'Smoke Alarm Compliance'],
    
    photosCount: 16,
    videoTourUrl: 'https://youtube.com/watch?v=mock-tour-cantonments',
    virtualTourUrl: 'https://my.matterport.com/show/?m=mock-cantonments',
    
    minCreditScore: 700,
    incomeMultiplier: 3,
    customScreeningQuestions: ['Tax compliance code', 'Employment guarantor details'],
    
    petPolicy: {
      allowed: true,
      deposit: 2000,
      weightLimit: 8,
      monthlyPetRent: 200,
      policyText: 'Small house cats or service dogs under 8kg permitted.'
    },
    utilityAllocations: {
      waterCovered: false,
      gasCovered: false,
      trashCovered: true,
      electricityCovered: false
    },
    parkingStorage: {
      assignedParking: true,
      garageFees: 400,
      storageLocker: true
    }
  },
  {
    id: 'prop-4',
    name: 'Sandton View Ridges',
    city: 'Johannesburg',
    country: 'South Africa',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    totalUnits: 15,
    occupiedUnits: 13,
    currency: 'ZAR',
    baseRent: 12500,
    address: 'West Road South, Morningside, Sandton',
    amenities: ['Secure Access Gate', 'Covered Carport', 'Clubhouse & Braai Area', 'Load-shedding Inverter Ready'],
    
    verificationIdType: 'Driver License',
    verificationIdNumber: 'ZA-DL-77391829',
    proofOfOwnershipType: 'Property Deed',
    proofOfOwnershipFile: 'sandton_title_deed_signed.pdf',
    businessLicense: 'CO-GP-38102-S',
    
    leadPaintDisclosure: false,
    epcRating: 'B',
    safetyCertificates: ['Electrical Compliance Certificate (CoC)', 'Burglar Proof Integrity Review'],
    
    photosCount: 12,
    videoTourUrl: 'https://youtube.com/watch?v=mock-tour-sandton',
    virtualTourUrl: 'https://my.matterport.com/show/?m=mock-sandton-ridges',
    
    minCreditScore: 660,
    incomeMultiplier: 3,
    customScreeningQuestions: ['Salary bank slip clearance', 'Personal reference contact'],
    
    petPolicy: {
      allowed: true,
      deposit: 3000,
      weightLimit: 20,
      monthlyPetRent: 250,
      policyText: 'Dogs under 20kg welcome with complex association approval.'
    },
    utilityAllocations: {
      waterCovered: true,
      gasCovered: false,
      trashCovered: true,
      electricityCovered: false
    },
    parkingStorage: {
      assignedParking: true,
      garageFees: 350,
      storageLocker: true
    }
  }
];

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: 'tenant-1',
    name: 'Mwangi Kamau',
    email: 'mwangi.kamau@nairobi-rent.com',
    phone: '+254 712 345 678',
    propertyId: 'prop-1',
    unitNumber: 'A4',
    status: 'Active',
    rentAmount: 55000,
    leaseStart: '2026-01-01',
    leaseEnd: '2026-12-31',
    balance: 0
  },
  {
    id: 'tenant-2',
    name: 'Fatima Bello',
    email: 'fatima.bello@yaba-rent.com',
    phone: '+234 803 111 2222',
    propertyId: 'prop-2',
    unitNumber: 'B12',
    status: 'Active',
    rentAmount: 350000,
    leaseStart: '2025-06-01',
    leaseEnd: '2026-05-31',
    balance: 0
  },
  {
    id: 'tenant-3',
    name: 'Kofi Mensah',
    email: 'kofi.mensah@accra-living.com',
    phone: '+233 24 411 2233',
    propertyId: 'prop-3',
    unitNumber: 'Suite 2',
    status: 'Active',
    rentAmount: 6500,
    leaseStart: '2025-09-01',
    leaseEnd: '2026-08-31',
    balance: 6500 // 1 Month pending rent
  },
  {
    id: 'tenant-4',
    name: 'Sipho Ndlovu',
    email: 'sipho.ndlovu@sandton-view.com',
    phone: '+27 82 555 1234',
    propertyId: 'prop-4',
    unitNumber: 'Unit 18',
    status: 'Active',
    rentAmount: 12500,
    leaseStart: '2025-11-01',
    leaseEnd: '2026-10-31',
    balance: 0
  }
];

export const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'pay-1',
    tenantId: 'tenant-1',
    propertyId: 'prop-1',
    tenantName: 'Mwangi Kamau',
    propertyName: 'Kilimani Palms Heights',
    amount: 55000,
    currency: 'KES',
    status: 'Success',
    method: 'M-Pesa',
    reference: 'QRE79HSD52',
    date: '2026-06-02',
    rentMonth: 'June 2026'
  },
  {
    id: 'pay-2',
    tenantId: 'tenant-2',
    propertyId: 'prop-2',
    tenantName: 'Fatima Bello',
    propertyName: 'Yaba Tech Hub Apartments',
    amount: 350000,
    currency: 'NGN',
    status: 'Success',
    method: 'Card (Paystack)',
    reference: 'PSTK-981240982-BL',
    date: '2026-06-01',
    rentMonth: 'June 2026'
  },
  {
    id: 'pay-3',
    tenantId: 'tenant-4',
    propertyId: 'prop-4',
    tenantName: 'Sipho Ndlovu',
    propertyName: 'Sandton View Ridges',
    amount: 12500,
    currency: 'ZAR',
    status: 'Success',
    method: 'Bank Transfer (Flutterwave)',
    reference: 'FLW-ZAR-90812-X',
    date: '2026-06-04',
    rentMonth: 'June 2026'
  },
  {
    id: 'pay-4',
    tenantId: 'tenant-1',
    propertyId: 'prop-1',
    tenantName: 'Mwangi Kamau',
    propertyName: 'Kilimani Palms Heights',
    amount: 55000,
    currency: 'KES',
    status: 'Success',
    method: 'M-Pesa',
    reference: 'QRE31JND94',
    date: '2026-05-01',
    rentMonth: 'May 2026'
  }
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-1',
    propertyId: 'prop-1',
    propertyName: 'Kilimani Palms Heights',
    applicantName: 'Dr. Amina Osei',
    applicantEmail: 'amina.osei@nairobi-health.org',
    applicantPhone: '+254 722 999 000',
    desiredRent: 55000,
    monthlyIncome: 180000,
    employmentStatus: 'Full-time Medical Officer at Nairobi Hospital',
    proofOfIncomeType: 'Bank Statement',
    proofOfIncomeText: `
      EQUITY BANK KENYA LTD - CHOGORIA RD BRANCH
      STATEMENT OF ACCOUNT FOR: DR. AMINA OSEI
      PERIOD: 01-MAY-2026 TO 31-MAY-2026
      
      TRANSACTIONS:
      02-MAY CASH DEPOSIT BY CHEQUE - OUTPATIENT SERVICES KES +45,000.00
      05-MAY SALARY CREDITED BY THE NAIROBI HOSPITAL KES +180,000.00 (REF: NAIHOSP/SAL/90124)
      10-MAY ATM WITHDRAWAL KES -20,000.00
      15-MAY MPESA SUPER SWEEP OUT KES -50,000.00
      24-MAY TRANSFER TO SAVINGS KES -40,000.00
      28-MAY DEPOSIT INTEREST KES +1,240.00
      
      TOTAL CREDITS: KES 226,240.00
      TOTAL DEBITS: KES 110,000.00
      CLOSING BALANCE: KES 156,240.00
    `,
    screeningStatus: 'Pending',
    dateSubmitted: '2026-06-25'
  },
  {
    id: 'app-2',
    propertyId: 'prop-2',
    propertyName: 'Yaba Tech Hub Apartments',
    applicantName: 'Chinedu Okafor',
    applicantEmail: 'chinedu@yabacodes.io',
    applicantPhone: '+234 812 444 5555',
    desiredRent: 350000,
    monthlyIncome: 1200000,
    employmentStatus: 'Lead Software Engineer at Reliance HMO',
    proofOfIncomeType: 'Bank Statement',
    proofOfIncomeText: `
      GUARANTY TRUST BANK PLC - ALAGOMEJI YABA BRANCH
      ACCOUNT NAME: CHINEDU OKAFOR
      STATEMENT PERIOD: MAY 01, 2026 - MAY 31, 2026
      
      HISTORICAL TRANSACTIONS:
      MAY 02 INCOMING DIRECT DEPOSIT / REMOTE SALARY NGN +1,200,000.00 (RELIANCE HEALTH INC)
      MAY 10 DEBIT TRANSACTION - FUEL STATION NGN -25,000.00
      MAY 14 DEBIT TRANSACTION - SUPERMARKET NGN -54,000.00
      MAY 20 OUTGOING WIRE - FAMILY UPKEEP NGN -150,000.00
      MAY 25 PAYSTACK PAYMENT TO AIRTEL NGN -10,000.00
      MAY 29 INTEREST PAYMENT NGN +2,500.00
      
      SUMMARY:
      AVERAGE BALANCE: NGN 980,000.00
      NET INCOME DETECTED: NGN 1,200,000.00
    `,
    screeningStatus: 'Pending',
    dateSubmitted: '2026-06-27'
  },
  {
    id: 'app-3',
    propertyId: 'prop-3',
    propertyName: 'Cantonments Executive Suites',
    applicantName: 'Ekow Boateng',
    applicantEmail: 'ekow.boateng@goldfields.com.gh',
    applicantPhone: '+233 26 555 6677',
    desiredRent: 6500,
    monthlyIncome: 12000,
    employmentStatus: 'Contract Specialist at Goldfields Ghana Ltd',
    proofOfIncomeType: 'Mobile Money Log',
    proofOfIncomeText: `
      MTN MOBILE MONEY RECONCILIATION STATEMENT
      CUSTOMER: EKOW BOATENG
      DATES: 2026-05-01 TO 2026-05-31
      
      SUMMARY LOG:
      01-05 DEPOSIT VIA AGENT #40192 GHS +10,000.00
      03-05 BILL PYMT DSTV GHS -250.00
      05-05 DEPOSIT FROM GOLDFIELDS GHANA GHS +12,000.00
      12-05 SEND MONEY TO MOTHER GHS -1,500.00
      20-05 OUTGOING TO CASH OUT GHS -4,000.00
      25-05 RECEIVED FROM SISTER GHS +1,000.00
      
      TOTAL INCOMING MO-MO CREDITS: GHS 23,000.00
      TOTAL OUTGOING MO-MO TRANSACTIONS: GHS 5,750.00
      CLOSING WALLET BALANCE: GHS 18,340.00
    `,
    screeningStatus: 'Screened',
    screeningReport: {
      score: 88,
      verifiedIncome: 12000,
      rentToIncomeRatio: 54.1,
      riskTier: 'Low',
      incomeStatus: 'Verified',
      fraudCheckFlags: {
        documentAltered: false,
        suspiciousTransactions: false,
        incomeMatchesClaim: true
      },
      riskFactors: [
        'Contract-based employment may present tenure risk, though the employer is a reputable mining enterprise.',
        'Rent-to-income ratio is 54.1%, which is slightly above the recommended 40% threshold but mitigated by significant mobile money savings balances.'
      ],
      recommendations: 'Highly recommended for approval. Request a 3-month security deposit in accordance with standard Cantonments Accra practices to hedge contract-based tenure.',
      extractedDetails: {
        employer: 'Goldfields Ghana Ltd',
        statementPeriod: 'May 01 - May 31, 2026',
        averageMonthlyCredits: 23000
      }
    },
    dateSubmitted: '2026-06-20'
  }
];

export const INITIAL_MAINTENANCE: MaintenanceRequest[] = [
  {
    id: 'maint-1',
    propertyId: 'prop-2',
    propertyName: 'Yaba Tech Hub Apartments',
    tenantId: 'tenant-2',
    tenantName: 'Fatima Bello',
    unitNumber: 'B12',
    issue: 'Borehole Water Pump failure / Low pressure',
    description: 'Since yesterday afternoon, there is no water pressure in the master bathroom. The booster pump seems to be buzzing but not pumping water. Please check the backup borehole supply tank.',
    priority: 'High',
    status: 'In Progress',
    date: '2026-06-28'
  },
  {
    id: 'maint-2',
    propertyId: 'prop-1',
    propertyName: 'Kilimani Palms Heights',
    tenantId: 'tenant-1',
    tenantName: 'Mwangi Kamau',
    unitNumber: 'A4',
    issue: 'Solar Panel Water Heater leaking',
    description: 'The solar heater on the roof is dripping water onto our balcony. The hot water flow is also lukewarm during mornings. Needs a solar technician to service the pipes.',
    priority: 'Medium',
    status: 'Open',
    date: '2026-06-29'
  }
];
