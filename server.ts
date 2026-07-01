import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Gemini Client safely
// Key check is performed on-demand in endpoints to avoid crashing the server on boot
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined. Please add it to Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Import initial data structures
import {
  INITIAL_PROPERTIES,
  INITIAL_TENANTS,
  INITIAL_PAYMENTS,
  INITIAL_APPLICATIONS,
  INITIAL_MAINTENANCE,
} from './src/data';
import { Property, Tenant, Payment, Application, MaintenanceRequest, ScreeningReport } from './src/types';

// In-memory data store for the live session
let properties: Property[] = [...INITIAL_PROPERTIES];
let tenants: Tenant[] = [...INITIAL_TENANTS];
let payments: Payment[] = [...INITIAL_PAYMENTS];
let applications: Application[] = [...INITIAL_APPLICATIONS];
let maintenance: MaintenanceRequest[] = [...INITIAL_MAINTENANCE];

// Dynamic auth storage to persist new credentials in current session
let landlords = [
  {
    email: 'landlord@kejasmart.com',
    password: 'password',
    name: 'KejaSmart Property Admin',
    companyName: 'KejaSmart Portfolios'
  },
  {
    email: 'landlord.com',
    password: 'password',
    name: 'KejaSmart Property Admin',
    companyName: 'KejaSmart Portfolios'
  },
  {
    email: 'landlord@landlord.com',
    password: 'password',
    name: 'KejaSmart Property Admin',
    companyName: 'KejaSmart Portfolios'
  }
];

let tenantPasswords = new Map<string, string>([
  ['mwangi.kamau@nairobi-rent.com', 'password'],
  ['olumide.adebayo@lagos-hub.com', 'password'],
  ['aba.mensah@accra-suites.com', 'password'],
  ['johan.vanderberg@sandton-view.com', 'password']
]);

const app = express();
app.use(express.json());

const PORT = 3000;

// API Endpoints
// --- Properties ---
app.get('/api/properties', (req, res) => {
  res.json(properties);
});

app.post('/api/properties', (req, res) => {
  const newProperty: Property = req.body;
  if (!newProperty.name || !newProperty.baseRent) {
    return res.status(400).json({ error: 'Property name and base rent are required' });
  }
  properties.push(newProperty);
  res.status(201).json(newProperty);
});

// --- Tenants ---
app.get('/api/tenants', (req, res) => {
  res.json(tenants);
});

// --- Payments ---
app.get('/api/payments', (req, res) => {
  res.json(payments);
});

app.post('/api/payments', (req, res) => {
  const { tenantId, amount, method, reference, rentMonth } = req.body;
  
  const tenant = tenants.find(t => t.id === tenantId);
  if (!tenant) {
    return res.status(404).json({ error: 'Tenant not found' });
  }

  const property = properties.find(p => p.id === tenant.propertyId);
  if (!property) {
    return res.status(404).json({ error: 'Property associated with tenant not found' });
  }

  // Record payment
  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    tenantId: tenant.id,
    propertyId: tenant.propertyId,
    tenantName: tenant.name,
    propertyName: property.name,
    amount: Number(amount),
    currency: property.currency,
    status: 'Success',
    method,
    reference: reference || `SIM-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    date: new Date().toISOString().split('T')[0],
    rentMonth: rentMonth || 'Current Month',
  };

  payments.unshift(newPayment);

  // Update tenant balance
  tenant.balance = Math.max(0, tenant.balance - Number(amount));

  res.status(201).json({ payment: newPayment, tenant });
});

// --- Applications & AI Screening ---
app.get('/api/applications', (req, res) => {
  res.json(applications);
});

app.post('/api/applications', (req, res) => {
  const {
    propertyId,
    applicantName,
    applicantEmail,
    applicantPhone,
    monthlyIncome,
    employmentStatus,
    proofOfIncomeType,
    proofOfIncomeText,
  } = req.body;

  const property = properties.find(p => p.id === propertyId);
  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  const newApp: Application = {
    id: `app-${Date.now()}`,
    propertyId,
    propertyName: property.name,
    applicantName,
    applicantEmail,
    applicantPhone,
    desiredRent: property.baseRent,
    monthlyIncome: Number(monthlyIncome),
    employmentStatus,
    proofOfIncomeType,
    proofOfIncomeText,
    screeningStatus: 'Pending',
    dateSubmitted: new Date().toISOString().split('T')[0],
  };

  applications.unshift(newApp);
  res.status(201).json(newApp);
});

// AI Automated Screening using Gemini 3.5-flash
app.post('/api/applications/:id/screen', async (req, res) => {
  const { id } = req.params;
  const application = applications.find(a => a.id === id);
  if (!application) {
    return res.status(404).json({ error: 'Application not found' });
  }

  application.screeningStatus = 'Screening';

  try {
    const ai = getGeminiClient();

    const prompt = `
      You are an expert real estate automated underwriting and credit scoring agent specializing in African rental markets (Nairobi, Lagos, Accra, Johannesburg).
      Analyze the tenant application and their attached financial statement (bank statement or mobile money log) to assess creditworthiness, fraud flags, risk tier, and financial capacity.

      Tenant Application Details:
      - Applicant Name: ${application.applicantName}
      - Applicant Email: ${application.applicantEmail}
      - Applicant Phone: ${application.applicantPhone}
      - Declared Monthly Income: ${application.monthlyIncome}
      - Employment Status/Employer Claimed: ${application.employmentStatus}
      - Intended Monthly Rent: ${application.desiredRent}
      
      Attached Proof of Income (${application.proofOfIncomeType}):
      """
      ${application.proofOfIncomeText}
      """

      INSTRUCTIONS:
      1. Verify if the salary deposits/credits in the statement match the declared income.
      2. Check for potential fraud or alter signs: inconsistent balances, circular cash sweeps, or gambling transactions.
      3. Calculate Rent-to-Income ratio (Intended Rent / Verified Monthly Income * 100).
      4. Assign a Credit Readiness score (0 to 100):
         - 80-100: Excellent stability, rent is < 35% of income, clear salary deposits.
         - 60-79: Moderate, minor balance sweeps, ratio 35%-50%.
         - < 60: High risk, unstable credits, rent ratio > 50%, or red flags.
      5. Provide clear risk factors and customized African landlord recommendations (such as mobile money deposit guarantees or co-signers).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an automated underwriting intelligence specialized in African property management screening. Your job is to strictly analyze raw statement logs (Mobile Money or Bank Statements) for verification, score, and recommendations. Return valid JSON output.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'Credit readiness score from 0 to 100 based on transaction history and stability' },
            verifiedIncome: { type: Type.NUMBER, description: 'Recurrent monthly income verified from statement deposits (in original currency)' },
            rentToIncomeRatio: { type: Type.NUMBER, description: 'Rent-to-income percentage' },
            riskTier: { type: Type.STRING, description: 'Risk tier: Low, Medium, or High' },
            incomeStatus: { type: Type.STRING, description: 'Income status: Verified, Unverified, or Discrepancy' },
            fraudCheckFlags: {
              type: Type.OBJECT,
              properties: {
                documentAltered: { type: Type.BOOLEAN, description: 'Signs of document altering or fake entries' },
                suspiciousTransactions: { type: Type.BOOLEAN, description: 'Presence of gambling, circular sweeps, or alarming debits' },
                incomeMatchesClaim: { type: Type.BOOLEAN, description: 'True if verified income matches self-reported income claims' },
              },
              required: ['documentAltered', 'suspiciousTransactions', 'incomeMatchesClaim'],
            },
            riskFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Key risk factors found in the logs',
            },
            recommendations: { type: Type.STRING, description: 'Landlord recommendations (e.g. require deposit, co-sign, approve)' },
            extractedDetails: {
              type: Type.OBJECT,
              properties: {
                employer: { type: Type.STRING, description: 'Identified employer or credit source' },
                statementPeriod: { type: Type.STRING, description: 'Statement period detected' },
                averageMonthlyCredits: { type: Type.NUMBER, description: 'Estimated monthly credit inflow' },
              },
              required: ['employer', 'statementPeriod', 'averageMonthlyCredits'],
            },
          },
          required: [
            'score',
            'verifiedIncome',
            'rentToIncomeRatio',
            'riskTier',
            'incomeStatus',
            'fraudCheckFlags',
            'riskFactors',
            'recommendations',
            'extractedDetails',
          ],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Empty response received from Gemini');
    }

    const report: ScreeningReport = JSON.parse(resultText);
    
    // Bind results to local store
    application.screeningStatus = 'Screened';
    application.screeningReport = report;

    res.json(application);
  } catch (error: any) {
    console.error('Gemini screening error:', error);
    application.screeningStatus = 'Pending'; // Revert back so they can try again
    res.status(500).json({
      error: 'AI Tenant Screening failed',
      details: error.message || error,
    });
  }
});

// Action application: approve or decline
app.post('/api/applications/:id/action', (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // 'Approve' | 'Decline'

  const application = applications.find(a => a.id === id);
  if (!application) {
    return res.status(404).json({ error: 'Application not found' });
  }

  if (action === 'Approve') {
    application.screeningStatus = 'Approved';

    // Check if property exists and update occupancy
    const property = properties.find(p => p.id === application.propertyId);
    if (property) {
      if (property.occupiedUnits < property.totalUnits) {
        property.occupiedUnits += 1;
      }
    }

    // Provision a new active Tenant account automatically
    const newTenant: Tenant = {
      id: `tenant-${Date.now()}`,
      name: application.applicantName,
      email: application.applicantEmail,
      phone: application.applicantPhone,
      propertyId: application.propertyId,
      unitNumber: `Suite ${Math.floor(Math.random() * 90 + 10)}`, // Assign unit dynamically
      status: 'Active',
      rentAmount: application.desiredRent,
      leaseStart: new Date().toISOString().split('T')[0],
      leaseEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      balance: application.desiredRent, // Initial rent invoice outstanding
    };

    tenants.push(newTenant);
    res.json({ application, tenant: newTenant });
  } else {
    application.screeningStatus = 'Declined';
    res.json({ application });
  }
});

// --- Maintenance Requests ---
app.get('/api/maintenance', (req, res) => {
  res.json(maintenance);
});

app.post('/api/maintenance', (req, res) => {
  const { tenantId, issue, description, priority } = req.body;

  const tenant = tenants.find(t => t.id === tenantId);
  if (!tenant) {
    return res.status(404).json({ error: 'Tenant not found' });
  }

  const property = properties.find(p => p.id === tenant.propertyId);
  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  const newRequest: MaintenanceRequest = {
    id: `maint-${Date.now()}`,
    propertyId: tenant.propertyId,
    propertyName: property.name,
    tenantId: tenant.id,
    tenantName: tenant.name,
    unitNumber: tenant.unitNumber,
    issue,
    description,
    priority,
    status: 'Open',
    date: new Date().toISOString().split('T')[0],
  };

  maintenance.unshift(newRequest);
  res.status(201).json(newRequest);
});

app.patch('/api/maintenance/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'Open' | 'In Progress' | 'Resolved'

  const request = maintenance.find(m => m.id === id);
  if (!request) {
    return res.status(404).json({ error: 'Maintenance request not found' });
  }

  request.status = status;
  res.json(request);
});

// --- Authentication & User Signup Endpoints ---

// Landlord Login
app.post('/api/auth/login/landlord', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  const trimmedEmail = email.trim().toLowerCase();
  let landlord = landlords.find(l => l.email.toLowerCase() === trimmedEmail && l.password === password);
  
  // High tolerance fallback: if email has 'landlord' or is 'landlord.com' and password is 'password', allow login
  if (!landlord && (trimmedEmail.includes('landlord') || trimmedEmail === 'landlord.com') && password === 'password') {
    landlord = {
      email: trimmedEmail,
      password: password,
      name: 'KejaSmart Property Admin',
      companyName: 'KejaSmart Portfolios'
    };
  }

  if (!landlord) {
    return res.status(401).json({ error: 'Invalid email or password. Use landlord.com with password "password" or sign up a new account.' });
  }

  res.json({
    role: 'landlord',
    email: landlord.email,
    name: landlord.name,
    companyName: landlord.companyName
  });
});

// Tenant Login
app.post('/api/auth/login/tenant', (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Please enter your registered email address.' });
  }

  const tenant = tenants.find(t => t.email.toLowerCase() === email.trim().toLowerCase());
  if (!tenant) {
    return res.status(404).json({ error: 'This email is not registered under any active lease. Sign up below to register.' });
  }

  // Check password if they have registered, or if it is one of our default accounts with 'password'
  const savedPassword = tenantPasswords.get(tenant.email.toLowerCase());
  if (savedPassword && savedPassword !== password) {
    return res.status(401).json({ error: 'Invalid password. Please enter the correct password for your tenant account.' });
  }

  res.json({
    role: 'tenant',
    tenantId: tenant.id,
    email: tenant.email,
    name: tenant.name
  });
});

// Landlord Signup
app.post('/api/auth/signup/landlord', (req, res) => {
  const {
    companyName,
    adminName,
    email,
    phone,
    city,
    currency,
    password,
    initialPropertyName,
    baseRent
  } = req.body;

  if (!companyName || !adminName || !email || !phone || !city || !currency || !password || !initialPropertyName || !baseRent) {
    return res.status(400).json({ error: 'All fields are required to register a landlord portfolio.' });
  }

  // Check if already exists
  const exists = landlords.some(l => l.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'A portfolio with this email address already exists.' });
  }

  // Register Landlord user
  const newLandlord = {
    email: email.trim().toLowerCase(),
    password,
    name: adminName.trim(),
    companyName: companyName.trim()
  };
  landlords.push(newLandlord);

  // Register their Initial Property
  const newProperty: Property = {
    id: `prop-${Date.now()}`,
    name: initialPropertyName.trim(),
    city: city.trim(),
    country: city === 'Nairobi' ? 'Kenya' : city === 'Lagos' ? 'Nigeria' : city === 'Accra' ? 'Ghana' : 'South Africa',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    totalUnits: 12,
    occupiedUnits: 0,
    currency: currency,
    baseRent: Number(baseRent),
    address: `${city} Central Area`,
    amenities: ['Solar Heating Backup', '24/7 Security Patrol', 'High-Speed Fiber Ready', 'Smart Prepaid Meters']
  };
  properties.push(newProperty);

  res.status(201).json({
    user: {
      role: 'landlord',
      email: newLandlord.email,
      name: newLandlord.name,
      companyName: newLandlord.companyName
    },
    property: newProperty
  });
});

// Tenant Signup
app.post('/api/auth/signup/tenant', (req, res) => {
  const {
    name,
    email,
    phone,
    propertyId,
    unitNumber,
    rentAmount,
    password
  } = req.body;

  if (!name || !email || !phone || !propertyId || !unitNumber || !rentAmount || !password) {
    return res.status(400).json({ error: 'All fields are required to register a tenant account.' });
  }

  // Verify property exists
  const property = properties.find(p => p.id === propertyId);
  if (!property) {
    return res.status(404).json({ error: 'The selected property does not exist.' });
  }

  // Check if tenant already exists
  const exists = tenants.some(t => t.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'A tenant account with this email address already exists.' });
  }

  // Add password to map
  tenantPasswords.set(email.trim().toLowerCase(), password);

  // Create active tenant
  const newTenant: Tenant = {
    id: `tenant-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    propertyId: propertyId,
    unitNumber: unitNumber.trim(),
    status: 'Active',
    rentAmount: Number(rentAmount),
    leaseStart: new Date().toISOString().split('T')[0],
    leaseEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
    balance: Number(rentAmount) // First month's rent invoice automatically due
  };

  tenants.push(newTenant);

  // Update property occupied units
  if (property.occupiedUnits < property.totalUnits) {
    property.occupiedUnits += 1;
  }

  res.status(201).json({
    user: {
      role: 'tenant',
      tenantId: newTenant.id,
      email: newTenant.email,
      name: newTenant.name
    },
    tenant: newTenant
  });
});

// --- Vite Middleware or Static Assets ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rent Management System Server running on http://localhost:${PORT}`);
  });
}

startServer();
