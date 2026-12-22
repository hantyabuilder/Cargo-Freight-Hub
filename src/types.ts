export type TransportMode = 'air' | 'ocean';

export type OceanContainerType = '20_ft_dry' | '40_ft_dry' | '40_ft_hq' | 'lcl';
export type AirCargoType = 'loose' | 'pallet' | 'uld';

export interface RateSearchQuery {
  mode: TransportMode;
  origin: string;
  destination: string;
  weight: number; // kg for air, kgs/tons for ocean
  volume: number; // cbm
  pieces?: number;
  commodity: string;
  readyDate: string;
  containerType?: OceanContainerType;
  airCargoType?: AirCargoType;
  temperatureControlled?: boolean;
  hazardous?: boolean;
}

export interface FreightQuote {
  id: string;
  carrierName: string;
  carrierLogo?: string;
  carrierCode: string;
  mode: TransportMode;
  origin: string;
  destination: string;
  flightOrVesselNumber: string;
  transitTimeDays: number;
  departureDate: string;
  arrivalDate: string;
  routeType: 'Direct' | '1-Stop' | 'Transshipment';
  ratePerUnit: number;
  totalFreightCost: number;
  surcharges: { name: string; amount: number }[];
  totalCost: number;
  carbonEmissionKg: number;
  reliabilityScore: number; // e.g. 98.5%
  freeStorageDays: number;
  validUntil: string;
  aircraftOrVesselName?: string;
}

export interface EBooking {
  id: string;
  bookingRef: string;
  awbOrBolNumber: string;
  quoteId: string;
  carrierName: string;
  carrierCode: string;
  mode: TransportMode;
  origin: string;
  destination: string;
  shipperName: string;
  consigneeName: string;
  weightKg: number;
  volumeCbm: number;
  pieces: number;
  commodity: string;
  status: 'Draft' | 'Booked' | 'Confirmed' | 'In Transit' | 'Customs' | 'Delivered' | 'Cancelled';
  totalCost: number;
  createdAt: string;
  departureDate: string;
  estimatedArrival: string;
  flightOrVessel: string;
}

export interface ScheduleItem {
  id: string;
  carrierName: string;
  carrierCode: string;
  mode: TransportMode;
  origin: string;
  destination: string;
  flightOrVessel: string;
  departureTime: string;
  arrivalTime: string;
  daysOfWeek: string[];
  capacityAvailable: string;
  status: 'On Time' | 'Delayed' | 'Full' | 'Scheduled';
}

export interface RateSheet {
  id: string;
  carrierName: string;
  mode: TransportMode;
  route: string;
  ratePerKgOrContainer: number;
  validFrom: string;
  validTo: string;
  minCharge: number;
  status: 'Active' | 'Expired' | 'Pending Review';
}

export interface TrackingEvent {
  timestamp: string;
  status: string;
  location: string;
  description: string;
  completed: boolean;
}

export interface TrackingResult {
  trackingNumber: string;
  awbOrBolNumber: string;
  carrierName: string;
  mode: TransportMode;
  origin: string;
  destination: string;
  currentStatus: string;
  estimatedDelivery: string;
  flightOrVessel: string;
  events: TrackingEvent[];
}

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'status-update';
  timestamp: string;
  read: boolean;
  awbOrBol?: string;
}

export interface DocumentAnnotation {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

export interface DocumentSignature {
  id: string;
  signerName: string;
  signerEmail: string;
  status: 'Pending' | 'Signed' | 'Declined';
  signatureType?: 'Draw' | 'Type' | 'Digital ID';
  signatureData?: string; // base64 or digital stamp string
  requestedAt: string;
  signedAt?: string;
  declinedReason?: string;
}

export interface DocumentVersion {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  details?: string;
}

export interface ShippingDocument {
  id: string;
  name: string;
  documentType: 'Commercial Invoice' | 'Packing List' | 'Certificate of Origin' | 'Bill of Lading / AWB' | 'Customs Declaration' | 'Insurance Certificate' | 'Other';
  awbOrBolNumber: string;
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  fileUrl?: string;
  status: 'Verified' | 'Pending Verification' | 'Rejected' | 'Draft';
  notes?: string;
  annotations?: DocumentAnnotation[];
  folderId?: string;
  ocrStatus?: 'Indexed' | 'Processing' | 'Failed';
  ocrData?: {
    confidence: number;
    extractedTextSnippet: string;
    indexedAt: string;
  };
  signatures?: DocumentSignature[];
  versionHistory?: DocumentVersion[];
}

export interface PathAlternative {
  name: string;
  legs: string[];
  fuelSavingsPct: number;
  carbonSavingsKg: number;
  transitTimeDays: number;
  etaChange: string;
  congestionLevel: 'Low' | 'Moderate' | 'High';
  feasibilityScore: number;
  rationale: string;
}

export interface GeopoliticalAlert {
  location: string;
  severity: 'Low' | 'Medium' | 'High';
  type: string;
  description: string;
}

export interface HubCongestion {
  hubCode: string;
  hubName: string;
  vesselsInQueue: number;
  averageDelayHours: number;
  congestionLevel: 'Low' | 'Moderate' | 'High';
  statusDescription: string;
}

export interface RouteOptimizationResult {
  currentRouteStatus: string;
  geopoliticalAlerts: GeopoliticalAlert[];
  portCongestion: HubCongestion[];
  alternatives: PathAlternative[];
  summary: string;
}

export interface Resource {
  id: string;
  name: string;
  type: 'Staff' | 'Equipment';
  totalCapacity: number;
  currentlyAllocated: number;
  status: 'Operational' | 'Maintenance' | 'Under-staffed';
  isOffline: boolean;
}

export interface CarrierVettingRequest {
  id: string;
  carrierName: string;
  contactEmail: string;
  insuranceDocumentId?: string; // Links to DocumentVault
  status: 'Pending' | 'Verified' | 'Rejected';
  submittedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: 'Delete' | 'UpdateStatus' | 'Create' | 'Upload' | 'Other';
  targetType: 'Booking' | 'Document' | 'Tracking' | 'System' | 'Carrier';
  targetId: string;
  details: string;
}

export interface WorkflowRule {
  id: string;
  trigger: string;
  action: string;
  active: boolean;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  trigger: string;
  action: string;
}

export interface ExecutionLog {
  id: string;
  ruleId: string;
  timestamp: string;
  status: 'success' | 'failure';
  action: string;
}


