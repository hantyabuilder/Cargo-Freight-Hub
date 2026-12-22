import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { FreightQuote, EBooking, ScheduleItem, RateSheet, RateSearchQuery } from "./src/types";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory database for bookings and rate sheets
  let bookings: EBooking[] = [
    {
      id: "bk-101",
      bookingRef: "WC-884920",
      awbOrBolNumber: "AWB-176-92837492",
      quoteId: "qt-1",
      carrierName: "Emirates SkyCargo",
      carrierCode: "EK",
      mode: "air",
      origin: "SIN",
      destination: "FRA",
      shipperName: "Global Apex Logistics SG",
      consigneeName: "EuroTrade GmbH",
      weightKg: 1250,
      volumeCbm: 7.5,
      pieces: 45,
      commodity: "Electronics & Semiconductors",
      status: "In Transit",
      totalCost: 5625,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      departureDate: "2026-07-29T08:00:00Z",
      estimatedArrival: "2026-07-30T18:30:00Z",
      flightOrVessel: "EK-432 (Boeing 777F)"
    },
    {
      id: "bk-102",
      bookingRef: "WC-773190",
      awbOrBolNumber: "BOL-MSCU-902834",
      quoteId: "qt-2",
      carrierName: "Maersk Line",
      carrierCode: "MAEU",
      mode: "ocean",
      origin: "SHA",
      destination: "RTM",
      shipperName: "Shanghai Precision Tech",
      consigneeName: "Rotterdam Cargo B.V.",
      weightKg: 18500,
      volumeCbm: 68.0,
      pieces: 120,
      commodity: "Automotive Parts",
      status: "Confirmed",
      totalCost: 3400,
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      departureDate: "2026-08-02T10:00:00Z",
      estimatedArrival: "2026-08-28T14:00:00Z",
      flightOrVessel: "MAERSK MC-KINNEY MOLLER V.042W"
    }
  ];

  let rateSheets: RateSheet[] = [
    { id: "rs-1", carrierName: "Emirates SkyCargo", mode: "air", route: "Asia (SIN/HKG) -> Europe (FRA/LHR)", ratePerKgOrContainer: 4.50, validFrom: "2026-07-01", validTo: "2026-08-31", minCharge: 350, status: "Active" },
    { id: "rs-2", carrierName: "Qatar Cargo", mode: "air", route: "Asia -> Middle East / USA", ratePerKgOrContainer: 4.10, validFrom: "2026-07-01", validTo: "2026-09-15", minCharge: 300, status: "Active" },
    { id: "rs-3", carrierName: "Maersk Line", mode: "ocean", route: "Shanghai (SHA) -> Rotterdam (RTM)", ratePerKgOrContainer: 3200, validFrom: "2026-07-01", validTo: "2026-08-15", minCharge: 3200, status: "Active" },
    { id: "rs-4", carrierName: "CMA CGM", mode: "ocean", route: "Singapore (SIN) -> Los Angeles (LAX)", ratePerKgOrContainer: 3650, validFrom: "2026-07-01", validTo: "2026-08-31", minCharge: 3650, status: "Active" },
    { id: "rs-5", carrierName: "Lufthansa Cargo", mode: "air", route: "FRA -> JFK (Transatlantic)", ratePerKgOrContainer: 3.85, validFrom: "2026-06-15", validTo: "2026-08-15", minCharge: 280, status: "Active" }
  ];

  // Helper to generate dynamic quotes
  function generateQuotes(query: RateSearchQuery): FreightQuote[] {
    const isAir = query.mode === 'air';
    const multiplier = isAir ? (query.weight > 500 ? 3.8 : 4.6) : 3200;

    if (isAir) {
      return [
        {
          id: `qt-${Date.now()}-1`,
          carrierName: "Emirates SkyCargo",
          carrierCode: "EK",
          carrierLogo: "✈️",
          mode: "air",
          origin: query.origin || "SIN",
          destination: query.destination || "FRA",
          flightOrVesselNumber: "EK-432",
          transitTimeDays: 2,
          departureDate: query.readyDate || "2026-07-30",
          arrivalDate: "2026-08-01",
          routeType: "Direct",
          ratePerUnit: multiplier,
          totalFreightCost: Math.round(query.weight * multiplier),
          surcharges: [
            { name: "Fuel Surcharge (SCC)", amount: Math.round(query.weight * 0.85) },
            { name: "Security Fee (MYC)", amount: 75 },
            { name: "Terminal Handling (THC)", amount: 120 }
          ],
          totalCost: Math.round(query.weight * multiplier + query.weight * 0.85 + 195),
          carbonEmissionKg: Math.round(query.weight * 1.85),
          reliabilityScore: 99.2,
          freeStorageDays: 3,
          validUntil: "2026-08-05",
          aircraftOrVesselName: "Boeing 777F Freighter"
        },
        {
          id: `qt-${Date.now()}-2`,
          carrierName: "Qatar Cargo",
          carrierCode: "QR",
          carrierLogo: "✈️",
          mode: "air",
          origin: query.origin || "SIN",
          destination: query.destination || "FRA",
          flightOrVesselNumber: "QR-846",
          transitTimeDays: 3,
          departureDate: query.readyDate || "2026-07-31",
          arrivalDate: "2026-08-03",
          routeType: "1-Stop",
          ratePerUnit: multiplier * 0.92,
          totalFreightCost: Math.round(query.weight * multiplier * 0.92),
          surcharges: [
            { name: "Fuel Surcharge (SCC)", amount: Math.round(query.weight * 0.80) },
            { name: "Security Fee", amount: 65 },
            { name: "Transit Hub Fee", amount: 95 }
          ],
          totalCost: Math.round(query.weight * multiplier * 0.92 + query.weight * 0.80 + 160),
          carbonEmissionKg: Math.round(query.weight * 2.10),
          reliabilityScore: 98.4,
          freeStorageDays: 3,
          validUntil: "2026-08-05",
          aircraftOrVesselName: "Airbus A350-1000"
        },
        {
          id: `qt-${Date.now()}-3`,
          carrierName: "Lufthansa Cargo",
          carrierCode: "LH",
          carrierLogo: "✈️",
          mode: "air",
          origin: query.origin || "SIN",
          destination: query.destination || "FRA",
          flightOrVesselNumber: "LH-779",
          transitTimeDays: 2,
          departureDate: query.readyDate || "2026-07-30",
          arrivalDate: "2026-08-01",
          routeType: "Direct",
          ratePerUnit: multiplier * 1.05,
          totalFreightCost: Math.round(query.weight * multiplier * 1.05),
          surcharges: [
            { name: "Fuel Surcharge", amount: Math.round(query.weight * 0.90) },
            { name: "Security Fee", amount: 90 }
          ],
          totalCost: Math.round(query.weight * multiplier * 1.05 + query.weight * 0.90 + 90),
          carbonEmissionKg: Math.round(query.weight * 1.75),
          reliabilityScore: 99.5,
          freeStorageDays: 4,
          validUntil: "2026-08-04",
          aircraftOrVesselName: "Boeing 777F"
        },
        {
          id: `qt-${Date.now()}-4`,
          carrierName: "Singapore Airlines Cargo",
          carrierCode: "SQ",
          carrierLogo: "✈️",
          mode: "air",
          origin: query.origin || "SIN",
          destination: query.destination || "FRA",
          flightOrVesselNumber: "SQ-026",
          transitTimeDays: 2,
          departureDate: query.readyDate || "2026-07-30",
          arrivalDate: "2026-08-01",
          routeType: "Direct",
          ratePerUnit: multiplier * 0.98,
          totalFreightCost: Math.round(query.weight * multiplier * 0.98),
          surcharges: [
            { name: "Fuel Surcharge", amount: Math.round(query.weight * 0.82) },
            { name: "Handling Fee", amount: 110 }
          ],
          totalCost: Math.round(query.weight * multiplier * 0.98 + query.weight * 0.82 + 110),
          carbonEmissionKg: Math.round(query.weight * 1.80),
          reliabilityScore: 99.1,
          freeStorageDays: 3,
          validUntil: "2026-08-06",
          aircraftOrVesselName: "Airbus A350F"
        }
      ];
    } else {
      return [
        {
          id: `qt-${Date.now()}-5`,
          carrierName: "Maersk Line",
          carrierCode: "MAEU",
          carrierLogo: "🚢",
          mode: "ocean",
          origin: query.origin || "SHA",
          destination: query.destination || "RTM",
          flightOrVesselNumber: "MAERSK MC-KINNEY 042W",
          transitTimeDays: 28,
          departureDate: query.readyDate || "2026-08-02",
          arrivalDate: "2026-08-30",
          routeType: "Direct",
          ratePerUnit: 3200,
          totalFreightCost: 3200,
          surcharges: [
            { name: "BAF (Bunker Adjustment Factor)", amount: 350 },
            { name: "CAF (Currency Adjustment)", amount: 120 },
            { name: "ISPS Port Security", amount: 45 }
          ],
          totalCost: 3715,
          carbonEmissionKg: Math.round(query.weight * 0.25),
          reliabilityScore: 94.8,
          freeStorageDays: 7,
          validUntil: "2026-08-15",
          aircraftOrVesselName: "Triple-E Container Ship"
        },
        {
          id: `qt-${Date.now()}-6`,
          carrierName: "CMA CGM",
          carrierCode: "CMDU",
          carrierLogo: "🚢",
          mode: "ocean",
          origin: query.origin || "SHA",
          destination: query.destination || "RTM",
          flightOrVesselNumber: "CMA CGM JACQUES SAADE 018E",
          transitTimeDays: 26,
          departureDate: query.readyDate || "2026-08-04",
          arrivalDate: "2026-08-30",
          routeType: "Direct",
          ratePerUnit: 3100,
          totalFreightCost: 3100,
          surcharges: [
            { name: "BAF Fuel Surcharge", amount: 330 },
            { name: "Terminal Handling Origin", amount: 210 }
          ],
          totalCost: 3640,
          carbonEmissionKg: Math.round(query.weight * 0.27),
          reliabilityScore: 93.2,
          freeStorageDays: 7,
          validUntil: "2026-08-14",
          aircraftOrVesselName: "LNG Powered Mega Max"
        },
        {
          id: `qt-${Date.now()}-7`,
          carrierName: "Hapag-Lloyd",
          carrierCode: "HLCU",
          carrierLogo: "🚢",
          mode: "ocean",
          origin: query.origin || "SHA",
          destination: query.destination || "RTM",
          flightOrVesselNumber: "BERLIN EXPRESS 091N",
          transitTimeDays: 29,
          departureDate: query.readyDate || "2026-08-05",
          arrivalDate: "2026-09-03",
          routeType: "1-Stop",
          ratePerUnit: 2950,
          totalFreightCost: 2950,
          surcharges: [
            { name: "BAF Surcharge", amount: 310 },
            { name: "Documentation Fee", amount: 65 }
          ],
          totalCost: 3325,
          carbonEmissionKg: Math.round(query.weight * 0.29),
          reliabilityScore: 95.1,
          freeStorageDays: 5,
          validUntil: "2026-08-20",
          aircraftOrVesselName: "Post-Panamax Vessel"
        },
        {
          id: `qt-${Date.now()}-8`,
          carrierName: "MSC (Mediterranean Shipping Co.)",
          carrierCode: "MSCU",
          carrierLogo: "🚢",
          mode: "ocean",
          origin: query.origin || "SHA",
          destination: query.destination || "RTM",
          flightOrVesselNumber: "MSC MICHELE 821W",
          transitTimeDays: 31,
          departureDate: query.readyDate || "2026-08-01",
          arrivalDate: "2026-09-01",
          routeType: "1-Stop",
          ratePerUnit: 2800,
          totalFreightCost: 2800,
          surcharges: [
            { name: "BAF Fuel Surcharge", amount: 290 },
            { name: "Peak Season Surcharge", amount: 150 }
          ],
          totalCost: 3240,
          carbonEmissionKg: Math.round(query.weight * 0.31),
          reliabilityScore: 91.5,
          freeStorageDays: 7,
          validUntil: "2026-08-10",
          aircraftOrVesselName: "Container Ship"
        }
      ];
    }
  }

  // API Routes
  app.post("/api/rates", (req, res) => {
    const query: RateSearchQuery = req.body;
    if (!query.origin || !query.destination) {
      return res.status(400).json({ error: "Origin and destination are required" });
    }
    const quotes = generateQuotes(query);
    res.json({ quotes, query });
  });

  app.get("/api/bookings", (req, res) => {
    res.json(bookings);
  });

  app.post("/api/bookings", (req, res) => {
    const newBookingData = req.body;
    const booking: EBooking = {
      id: `bk-${Date.now()}`,
      bookingRef: `WC-${Math.floor(100000 + Math.random() * 900000)}`,
      awbOrBolNumber: newBookingData.mode === 'air' ? `AWB-176-${Math.floor(10000000 + Math.random() * 90000000)}` : `BOL-MSCU-${Math.floor(1000000 + Math.random() * 9000000)}`,
      quoteId: newBookingData.quoteId,
      carrierName: newBookingData.carrierName,
      carrierCode: newBookingData.carrierCode,
      mode: newBookingData.mode,
      origin: newBookingData.origin,
      destination: newBookingData.destination,
      shipperName: newBookingData.shipperName || "Global Forwarder Inc.",
      consigneeName: newBookingData.consigneeName || "Receiver Corp",
      weightKg: newBookingData.weightKg || 500,
      volumeCbm: newBookingData.volumeCbm || 3.0,
      pieces: newBookingData.pieces || 10,
      commodity: newBookingData.commodity || "General Cargo",
      status: "Booked",
      totalCost: newBookingData.totalCost || 1200,
      createdAt: new Date().toISOString(),
      departureDate: newBookingData.departureDate || "2026-08-01T08:00:00Z",
      estimatedArrival: newBookingData.estimatedArrival || "2026-08-03T18:00:00Z",
      flightOrVessel: newBookingData.flightOrVessel || "Direct Carrier Service"
    };

    bookings.unshift(booking);
    res.status(201).json(booking);
  });

  app.delete("/api/bookings/:id", (req, res) => {
    const { id } = req.params;
    bookings = bookings.filter(b => b.id !== id);
    res.json({ success: true });
  });

  app.post("/api/bookings/bulk-delete", (req, res) => {
    const { ids } = req.body;
    if (Array.isArray(ids)) {
      bookings = bookings.filter(b => !ids.includes(b.id));
    }
    res.json({ success: true, remaining: bookings.length });
  });

  app.post("/api/bookings/bulk-status", (req, res) => {
    const { ids, status } = req.body;
    if (Array.isArray(ids) && status) {
      bookings = bookings.map(b => ids.includes(b.id) ? { ...b, status } : b);
    }
    res.json({ success: true, bookings });
  });

  app.get("/api/schedules", (req, res) => {
    const schedules: ScheduleItem[] = [
      { id: "sch-1", carrierName: "Emirates SkyCargo", carrierCode: "EK", mode: "air", origin: "SIN", destination: "FRA", flightOrVessel: "EK-432", departureTime: "02:15", arrivalTime: "08:40 (+1)", daysOfWeek: ["Mon", "Wed", "Fri", "Sun"], capacityAvailable: "High (18,500 kg)", status: "On Time" },
      { id: "sch-2", carrierName: "Qatar Cargo", carrierCode: "QR", mode: "air", origin: "HKG", destination: "ORD", flightOrVessel: "QR-812", departureTime: "23:45", arrivalTime: "04:30 (+1)", daysOfWeek: ["Tue", "Thu", "Sat"], capacityAvailable: "Medium (9,200 kg)", status: "On Time" },
      { id: "sch-3", carrierName: "Maersk Line", carrierCode: "MAEU", mode: "ocean", origin: "SHA", destination: "RTM", flightOrVessel: "MAERSK MC-KINNEY 042W", departureTime: "14:00", arrivalTime: "28 Days", daysOfWeek: ["Every Monday"], capacityAvailable: "Available (40' FCL)", status: "Scheduled" },
      { id: "sch-4", carrierName: "CMA CGM", carrierCode: "CMDU", mode: "ocean", origin: "SIN", destination: "LAX", flightOrVessel: "CMA CGM JACQUES SAADE", departureTime: "18:30", arrivalTime: "19 Days", daysOfWeek: ["Every Wednesday"], capacityAvailable: "Limited Slots", status: "Scheduled" },
      { id: "sch-5", carrierName: "Lufthansa Cargo", carrierCode: "LH", mode: "air", origin: "FRA", destination: "JFK", flightOrVessel: "LH-400", departureTime: "10:20", arrivalTime: "13:10", daysOfWeek: ["Daily"], capacityAvailable: "High (24,000 kg)", status: "On Time" }
    ];
    res.json(schedules);
  });

  app.get("/api/ratesheets", (req, res) => {
    res.json(rateSheets);
  });

  app.get("/api/analytics", (req, res) => {
    res.json({
      totalSpendMonthly: 284500,
      activeShipmentsCount: bookings.length,
      averageTransitDaysAir: 2.4,
      averageTransitDaysOcean: 27.5,
      carbonSavedKg: 14200,
      spendByMonth: [
        { month: "Feb", air: 68000, ocean: 110000, airPrior: 61000, oceanPrior: 98000, total: 178000, totalPrior: 159000 },
        { month: "Mar", air: 74000, ocean: 125000, airPrior: 67000, oceanPrior: 112000, total: 199000, totalPrior: 179000 },
        { month: "Apr", air: 82000, ocean: 140000, airPrior: 73000, oceanPrior: 124000, total: 222000, totalPrior: 197000 },
        { month: "May", air: 91000, ocean: 135000, airPrior: 80000, oceanPrior: 120000, total: 226000, totalPrior: 200000 },
        { month: "Jun", air: 88000, ocean: 155000, airPrior: 79000, oceanPrior: 138000, total: 243000, totalPrior: 217000 },
        { month: "Jul", air: 96000, ocean: 168000, airPrior: 85000, oceanPrior: 148000, total: 264000, totalPrior: 233000 }
      ],
      yoyMetrics: {
        spendGrowthPct: +12.4,
        shipmentsGrowthPct: +18.5,
        carbonReductionPct: -24.1
      },
      carrierDistribution: [
        { name: "Emirates", value: 35 },
        { name: "Maersk", value: 30 },
        { name: "Qatar Cargo", value: 15 },
        { name: "CMA CGM", value: 12 },
        { name: "Others", value: 8 }
      ]
    });
  });

  // Tracking endpoint
  app.get("/api/track/:trackingNumber", (req, res) => {
    const { trackingNumber } = req.params;
    const cleanNum = trackingNumber.trim().toUpperCase();

    // Mock tracking database or generate realistic tracking info
    const mockTrackingData: Record<string, any> = {
      "AWB-176-92837492": {
        trackingNumber: cleanNum,
        awbOrBolNumber: "AWB-176-92837492",
        carrierName: "Emirates SkyCargo",
        mode: "air",
        origin: "SIN (Singapore)",
        destination: "FRA (Frankfurt)",
        currentStatus: "In Transit - Airborne over Middle East",
        estimatedDelivery: "2026-07-30 18:30 UTC",
        flightOrVessel: "EK-432 (Boeing 777F)",
        events: [
          { timestamp: "2026-07-29 02:15", status: "Flight Departed", location: "SIN Changi Cargo Terminal", description: "Cargo loaded onto Boeing 777F Freighter. Flight EK-432 departed on schedule.", completed: true },
          { timestamp: "2026-07-28 22:00", status: "Security Clearance & Acceptance", location: "SIN Changi Airport", description: "Screened and accepted for carriage. E-AWB validated.", completed: true },
          { timestamp: "2026-07-28 16:30", status: "Electronic Booking Received", location: "WebCargo Hub", description: "Instant e-booking confirmed with Emirates SkyCargo.", completed: true },
          { timestamp: "2026-07-30 18:30 (Est.)", status: "Scheduled Arrival", location: "FRA Frankfurt Airport", description: "Expected landing and customs staging.", completed: false }
        ]
      },
      "BOL-MSCU-902834": {
        trackingNumber: cleanNum,
        awbOrBolNumber: "BOL-MSCU-902834",
        carrierName: "Maersk Line",
        mode: "ocean",
        origin: "SHA (Shanghai)",
        destination: "RTM (Rotterdam)",
        currentStatus: "In Transit - Vessel underway in Indian Ocean",
        estimatedDelivery: "2026-08-28 14:00 UTC",
        flightOrVessel: "MAERSK MC-KINNEY MOLLER V.042W",
        events: [
          { timestamp: "2026-08-02 10:00", status: "Vessel Departed Berth", location: "SHA Shanghai Port", description: "Container loaded on Triple-E vessel. Departure confirmed.", completed: true },
          { timestamp: "2026-08-01 14:30", status: "Container Gate-In", location: "SHA Port Terminal", description: "FCL Container 40' Dry gated in and stacked.", completed: true },
          { timestamp: "2026-07-31 09:15", status: "Booking Confirmed", location: "WebCargo Hub", description: "Ocean space allocation secured with Maersk Line.", completed: true },
          { timestamp: "2026-08-28 14:00 (Est.)", status: "Port Discharge", location: "RTM Rotterdam Port", description: "Scheduled container discharge and terminal release.", completed: false }
        ]
      }
    };

    const data = mockTrackingData[cleanNum] || {
      trackingNumber: cleanNum,
      awbOrBolNumber: cleanNum,
      carrierName: cleanNum.startsWith("AWB") ? "Lufthansa Cargo" : "CMA CGM",
      mode: cleanNum.startsWith("AWB") ? "air" : "ocean",
      origin: "HKG (Hong Kong)",
      destination: "LAX (Los Angeles)",
      currentStatus: "In Transit - Hub Processing",
      estimatedDelivery: "2026-08-05 12:00 UTC",
      flightOrVessel: cleanNum.startsWith("AWB") ? "LH-779 (Boeing 777F)" : "CMA CGM JACQUES SAADE",
      events: [
        { timestamp: "2026-07-29 08:00", status: "Carrier Acceptance", location: "Origin Terminal", description: "Cargo accepted into carrier warehouse.", completed: true },
        { timestamp: "2026-07-29 04:00", status: "Booking Confirmed", location: "WebCargo Hub", description: "Instant digital booking created.", completed: true },
        { timestamp: "2026-08-02 14:00 (Est.)", status: "Final Delivery", location: "Destination Warehouse", description: "Scheduled final consignee delivery.", completed: false }
      ]
    };

    res.json(data);
  });

  // Gemini AI Route Advisor & Cargo Assistant
  app.post("/api/ai/optimize", async (req, res) => {
    const { query, shipmentDetails } = req.body;
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({
          advice: "Gemini API key is not configured in environment secrets. Using fallback digital logistics intelligence: For optimal cost vs carbon, combining ocean freight for bulk volume with air freight for urgent SKUs is recommended. Ensure customs documentation (Commercial Invoice, Packing List, Certificate of Origin) are pre-cleared via e-AWB/e-BOL before departure."
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are WebCargo's Expert AI Freight & Logistics Advisor. A freight forwarder is asking: "${query || 'How can I optimize my supply chain routes and reduce carbon emissions?'}"
Shipment Context: ${JSON.stringify(shipmentDetails || { route: "Asia to Europe", mode: "Multi-modal", weight: "1500kg" })}

Provide a concise, professional, expert logistics analysis covering:
1. Route & Mode Recommendation (Air vs Ocean)
2. Cost & Transit Time Trade-offs
3. Customs & Compliance Tips
4. Carbon Footprint Reduction Strategies
Format with clean Markdown bullet points.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ advice: response.text });
    } catch (error: any) {
      console.error("Gemini AI error:", error);
      res.json({
        advice: "### AI Logistics Advisory (Quota / Service Fallback)\n- **Route Optimization:** Direct routing via primary airline/vessel hubs yields lowest disruption risk.\n- **Cost Efficiency:** Consolidating shipments into weekly FCL or high-density air ULD reduces unit freight cost by ~14%.\n- **Compliance:** Ensure customs pre-clearance and E-AWB documentation are validated prior to cargo acceptance."
      });
    }
  });

  // AI Route Suggestions based on geopolitical constraints, port congestion, and fuel efficiency
  app.post("/api/ai/route-suggestions", async (req, res) => {
    const { shipment } = req.body;
    const mode = shipment?.mode || 'air';
    const origin = shipment?.origin || 'SIN';
    const destination = shipment?.destination || 'FRA';

    // Rich fallbacks in case Gemini API key is missing
    const fallbackOcean = {
      currentRouteStatus: "The primary ocean transit lane is facing critical delays of 48-72 hours due to high vessel backlogs at European arrival terminals and active naval security corridors along traditional routes.",
      geopoliticalAlerts: [
        {
          location: "Red Sea & Bab-el-Mandeb Strait",
          severity: "High",
          type: "Maritime Security Closure",
          description: "Escalating security threats are forcing global container carriers to bypass the Suez Canal entirely, re-routing vessels around Africa's Cape of Good Hope, which adds 10-14 days and up to 1,500 extra nautical miles."
        },
        {
          location: "Strait of Malacca",
          severity: "Medium",
          type: "Navigational Chokepoint",
          description: "Anti-piracy patrols and increased military maritime security drills are capping vessel speeds at 12 knots, leading to minor outbound queues from Singapore PSA."
        }
      ],
      portCongestion: [
        {
          hubCode: "SIN",
          hubName: "Port of Singapore (PSA Terminal)",
          vesselsInQueue: 38,
          averageDelayHours: 16,
          congestionLevel: "Moderate",
          statusDescription: "Berth occupancy is hovering around 82% due to arrival bunching. Container dwell times average 4.1 days for westbound European cargo."
        },
        {
          hubCode: "RTM",
          hubName: "Port of Rotterdam (ECT Delta)",
          vesselsInQueue: 54,
          averageDelayHours: 34,
          congestionLevel: "High",
          statusDescription: "Severe yard congestion driven by labor deficits and inland barge delays. Container stacking capacity is currently operating at 91%."
        },
        {
          hubCode: "DXB",
          hubName: "Port of Jebel Ali (DP World Dubai)",
          vesselsInQueue: 8,
          averageDelayHours: 4,
          congestionLevel: "Low",
          statusDescription: "Operating efficiently. Fast transshipment processing with vessel berthing wait times under 4 hours."
        }
      ],
      alternatives: [
        {
          name: "Suez Canal Bypass (Cape of Good Hope Route)",
          legs: [origin.substring(0, 3), "SIN", "COG", "ALG", destination.substring(0, 3)],
          fuelSavingsPct: 14.5,
          carbonSavingsKg: 950,
          transitTimeDays: 36,
          etaChange: "+9 days",
          congestionLevel: "Low",
          feasibilityScore: 96,
          rationale: "Steers clear of Red Sea security conflicts entirely. By utilizing a optimized 'slow-steaming' engine profile across the longer African passage, container vessels save 14.5% in fuel-burn rates compared to navigating through congested canals."
        },
        {
          name: "Eurasian Landbridge Intermodal Rail Bypass",
          legs: [origin.substring(0, 3), "ALA", "MSK", destination.substring(0, 3)],
          fuelSavingsPct: 26.2,
          carbonSavingsKg: 2100,
          transitTimeDays: 15,
          etaChange: "-13 days",
          congestionLevel: "Low",
          feasibilityScore: 84,
          rationale: "Switches transit from sea to overland freight rail via Kazakhstan. Bypasses all active ocean chokepoints and European port bottlenecks, speeding up delivery by 13 days while cutting total carbon output by 26%."
        }
      ],
      summary: "For high-volume bulk commodities, the Cape of Good Hope slower-steaming bypass offers absolute security and optimized fuel efficiency. For high-value urgent components, the Eurasian Landbridge Rail route is highly recommended to bypass seaport delays completely."
    };

    const fallbackAir = {
      currentRouteStatus: "The direct air shipping lane is experiencing minor routing overheads of 2-4 hours due to high-altitude jet stream headwind corridors and ground-handling labor shortages at major import hubs.",
      geopoliticalAlerts: [
        {
          location: "East European Airspace Corridor",
          severity: "High",
          type: "Airspace Restriction",
          description: "Sovereign airspace closures are forcing commercial freighters to detour around northern regions, extending flight distances by 1,150 nautical miles and raising fuel requirements by ~15%."
        },
        {
          location: "Central Arabian Air Lanes",
          severity: "Medium",
          type: "Flight Path Crowding",
          description: "High volume of redirected transatlantic and trans-continental flights is causing ATC to enforce strict 20-minute holding patterns during cargo peak hours."
        }
      ],
      portCongestion: [
        {
          hubCode: origin.substring(0, 3),
          hubName: "Origin Cargo Terminal",
          vesselsInQueue: 12,
          averageDelayHours: 2,
          congestionLevel: "Low",
          statusDescription: "Nominal operational status. Standard security screening and ULD build-up times remain optimal."
        },
        {
          hubCode: destination.substring(0, 3),
          hubName: "Destination Hub City",
          vesselsInQueue: 38,
          averageDelayHours: 11,
          congestionLevel: "High",
          statusDescription: "Customs cargo sorting queues are congested due to heavy import volumes. Terminal warehousing dwell times average 10.5 hours."
        },
        {
          hubCode: "DXB",
          hubName: "Dubai Intl Air Cargo Center",
          vesselsInQueue: 15,
          averageDelayHours: 4,
          congestionLevel: "Low",
          statusDescription: "Highly fluid transshipment throughput. Connecting flights are on-schedule with fast turnaround times."
        }
      ],
      alternatives: [
        {
          name: "Jet-Stream Optimized North Polar Route",
          legs: [origin.substring(0, 3), "NRT", "ANC", destination.substring(0, 3)],
          fuelSavingsPct: 10.8,
          carbonSavingsKg: 780,
          transitTimeDays: 1.4,
          etaChange: "-6 hours",
          congestionLevel: "Low",
          feasibilityScore: 94,
          rationale: "Reroutes transit via Anchorage, Alaska (ANC) using a high-latitude polar corridor. By catching strong polar jet-stream tailwinds of up to 115 knots, the flight achieves a 10.8% total fuel burn reduction and shortens connection waiting times."
        },
        {
          name: "Multi-modal Jebel Ali Sea-Air Bypass Corridor",
          legs: [origin.substring(0, 3), "DXB", destination.substring(0, 3)],
          fuelSavingsPct: 38.0,
          carbonSavingsKg: 3100,
          transitTimeDays: 6,
          etaChange: "+4.5 days",
          congestionLevel: "Low",
          feasibilityScore: 90,
          rationale: "Combines fast ocean cargo to Port Jebel Ali in Dubai with a seamless priority air transition to Dubai Cargo Terminal. Lowers transit cost by 55% and cuts carbon emissions by 38% compared to direct flight routing."
        }
      ],
      summary: "For express cargo, routing through the North Polar track avoids major jet stream headwinds and provides a 10.8% fuel/carbon savings. For cost-conscious freight, the Dubai Sea-Air corridor is highly attractive, balancing time and cost."
    };

    const fallback = mode === 'air' ? fallbackAir : fallbackOcean;

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Safe, beautiful fallback structure
        return res.json({ result: fallback });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are WebCargo's Expert AI Route Optimization Sentinel.
Analyze multi-leg path options and provide a fuel-efficient route optimization report for a shipment.

Shipment Details:
- Waybill / BOL: ${shipment?.awbOrBolNumber || 'SHIPMENT-909'}
- Carrier: ${shipment?.carrierName || 'Global Carrier'}
- Mode: ${mode}
- Origin: ${origin}
- Destination: ${destination}
- Current Flight/Vessel: ${shipment?.flightOrVessel || 'N/A'}

Consider:
1. Current geopolitical constraints, tensions, airspace closures (e.g. Red Sea conflicts, airspace blockades), and their direct impact on shipping times/fuel.
2. Port/airport cargo congestion and bottlenecks at transshipment hubs (e.g. queue sizes, container dwell times).
3. Fuel-efficient alternative paths (air, ocean, or multi-modal/intermodal).

Generate the route suggestions matching the exact requested JSON schema structure. Make the geopolitical alerts and congestion data highly specific, relevant, and realistic.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              currentRouteStatus: {
                type: Type.STRING,
                description: "Evaluation of the current route's efficiency and bottlenecks."
              },
              geopoliticalAlerts: {
                type: Type.ARRAY,
                description: "List of highly realistic active geopolitical risks/closures impacting the lanes of this route.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    location: { type: Type.STRING },
                    severity: { type: Type.STRING, description: "Low, Medium, or High" },
                    type: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["location", "severity", "type", "description"]
                }
              },
              portCongestion: {
                type: Type.ARRAY,
                description: "Congestion and wait time info at transshipment hubs.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hubCode: { type: Type.STRING },
                    hubName: { type: Type.STRING },
                    vesselsInQueue: { type: Type.INTEGER },
                    averageDelayHours: { type: Type.INTEGER },
                    congestionLevel: { type: Type.STRING, description: "Low, Moderate, or High" },
                    statusDescription: { type: Type.STRING }
                  },
                  required: ["hubCode", "hubName", "vesselsInQueue", "averageDelayHours", "congestionLevel", "statusDescription"]
                }
              },
              alternatives: {
                type: Type.ARRAY,
                description: "Two or three optimized alternative routes that avoid active blockades or congested ports.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    legs: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Sequence of hub airport/port codes, e.g. ['SHA', 'SIN', 'COG', 'RTM']" },
                    fuelSavingsPct: { type: Type.NUMBER, description: "Fuel savings percentage" },
                    carbonSavingsKg: { type: Type.NUMBER, description: "Carbon reduction in kg" },
                    transitTimeDays: { type: Type.NUMBER, description: "Transit duration in days" },
                    etaChange: { type: Type.STRING, description: "ETA change compared to current path, e.g. -2 days, +7 days" },
                    congestionLevel: { type: Type.STRING, description: "Low, Moderate, or High" },
                    feasibilityScore: { type: Type.INTEGER, description: "Feasibility score from 1 to 100" },
                    rationale: { type: Type.STRING, description: "Explanation of how it reduces fuel/emissions and bypasses active tensions/congestion." }
                  },
                  required: ["name", "legs", "fuelSavingsPct", "carbonSavingsKg", "transitTimeDays", "etaChange", "congestionLevel", "feasibilityScore", "rationale"]
                }
              },
              summary: {
                type: Type.STRING,
                description: "AI operational summary advising which route to choose."
              }
            },
            required: ["currentRouteStatus", "geopoliticalAlerts", "portCongestion", "alternatives", "summary"]
          }
        }
      });

      const parsed = JSON.parse(response.text);
      res.json({ result: parsed });
    } catch (error: any) {
      console.error("Gemini AI route suggestion error:", error);
      res.json({ result: fallback });
    }
  });


  // AI Congestion & ETA Buffer Sentinel Endpoint
  app.post("/api/ai/smart-booking", async (req, res) => {
    const { mode, origin, destination, weight, volume, commodity } = req.body;
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      
      // Extract some historical context from the bookings array
      const historicalContext = bookings.slice(0, 10).map(b => ({
        carrier: b.carrierName,
        route: `${b.origin}->${b.destination}`,
        mode: b.mode,
        commodity: b.commodity
      }));

      const marketContext = rateSheets.filter(rs => rs.mode === mode).slice(0, 5);

      if (!apiKey) {
        return res.json({ 
          advice: `### Smart Booking Insights (Heuristics)
- **Carrier Preference:** Based on your history, you frequently use **Emirates SkyCargo** for this lane. They are currently offering competitive rates.
- **Routing Strategy:** Consider **Direct routing** to minimize handling risks for ${commodity}.
- **Consolidation:** For a ${weight}kg shipment, consolidation into a standard ULD could save ~12% on freight costs compared to loose-load.
- **Market Rate Alert:** Current market baseline for ${origin}➔${destination} is holding steady at $4.50/kg.`
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are the WebCargo AI Smart Booking Assistant. 
        Current Shipment:
        - Mode: ${mode}
        - Route: ${origin} to ${destination}
        - Specs: ${weight}kg, ${volume}cbm
        - Commodity: ${commodity}

        User Historical Preferences (Context):
        ${JSON.stringify(historicalContext)}

        Current Market Rates (Reference):
        ${JSON.stringify(marketContext)}

        Task: Provide 3 specific, optimal booking parameter suggestions. 
        Focus on:
        1. Recommended Carrier (based on history and market rates)
        2. Routing Strategy (direct vs 1-stop)
        3. Cargo Consolidation opportunities.

        Format your response in clean Markdown with bold headings. Keep it highly professional and data-driven.`;

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: prompt,
      });

      res.json({ advice: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to generate smart booking suggestions." });
    }
  });

  // AI Congestion & ETA Buffer Sentinel Endpoint
  app.post("/api/ai/congestion-buffer", async (req, res) => {
    const { trackingNumber, carrierName, mode, origin, destination, flightOrVessel, estimatedDelivery } = req.body;

    const fallback = {
      analyzedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      shipmentId: trackingNumber || "BOL-MSCU-902834",
      congestionIndex: mode === 'air' ? 4.2 : 8.4,
      globalMaritimeStatus: "Critical congestion at European import terminals and Cape detour routes. Elevated queues at East Asian hubs.",
      activeChokepointDelays: [
        { name: "Suez Canal Bypass (Cape of Good Hope)", delayDays: 11.2, status: "Critical detour congestion with high container vessel traffic" },
        { name: "Port of Rotterdam (ECT Delta Terminal)", delayDays: 2.5, status: "Severe yard saturation & terminal congestion" },
        { name: "Port of Singapore (PSA Terminal)", delayDays: 0.8, status: "Moderate wait times for berthing and crane slots" }
      ],
      suggestedBufferHours: mode === 'air' ? 8 : 36,
      bufferExplanation: mode === 'air'
        ? "Minor airport warehouse handling backlogs and customs inspection wait times suggest a precautionary buffer of 8 hours."
        : "Vessel routing detour around Africa's Cape of Good Hope combined with high yard occupancy rates (91%) at Rotterdam ECT Delta requires a buffer time adjustment of 36 hours (+1.5 days).",
      originalEta: estimatedDelivery || "2026-08-28 14:00 UTC",
      adjustedEta: "",
      riskLevel: mode === 'air' ? "Low" : "High",
      geopoliticalThreatImpact: mode === 'air'
        ? "East European sovereign airspace closures are causing standard cargo flights to detour, adding minor flight-handling overhead."
        : "Geopolitical tensions in the Bab-el-Mandeb Strait continue to force 95% of container vessels to detour around Africa, adding 10-14 days."
    };

    // Calculate adjustedEta dynamically for fallback
    try {
      const baseEtaStr = (estimatedDelivery || "2026-08-28 14:00 UTC").replace(" UTC", "");
      const baseEta = new Date(baseEtaStr);
      if (isNaN(baseEta.getTime())) {
        fallback.adjustedEta = "2026-08-30 02:00 UTC";
      } else {
        const adjustedDate = new Date(baseEta.getTime() + fallback.suggestedBufferHours * 60 * 60 * 1000);
        fallback.adjustedEta = adjustedDate.toISOString().replace('T', ' ').substring(0, 16) + " UTC";
      }
    } catch {
      fallback.adjustedEta = "2026-08-30 02:00 UTC";
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({ result: fallback });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are WebCargo's AI Maritime & Air Cargo Congestion Sentinel.
Analyze current global congestion telemetry and calculate the required ETA buffer time (in hours) and adjusted ETA.

Shipment details:
- Tracking/AWB/BOL: ${trackingNumber}
- Carrier: ${carrierName}
- Mode: ${mode}
- Origin: ${origin}
- Destination: ${destination}
- Vessel/Flight: ${flightOrVessel}
- Current ETA: ${estimatedDelivery || "2026-08-28 14:00 UTC"}

Determine:
1. Current congestionIndex on a 1.0 to 10.0 scale.
2. A list of 2-3 specific global maritime or aviation chokepoints or hubs experiencing delays relevant to this route.
3. A suggested buffer time adjustment in hours (e.g. 12, 24, 36, 48) based on these delays.
4. A professional explanation of the bottleneck.
5. Calculated adjusted ETA (adding the buffer hours to the current ETA of ${estimatedDelivery || "2026-08-28 14:00 UTC"}).
6. An overall riskLevel: Low, Medium, or High.
7. Specific geopolitical threat impacts on this lane.

Response must match the requested JSON schema. Make the data highly context-specific, realistic, and formatted professionally.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analyzedAt: { type: Type.STRING },
              shipmentId: { type: Type.STRING },
              congestionIndex: { type: Type.NUMBER },
              globalMaritimeStatus: { type: Type.STRING },
              activeChokepointDelays: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    delayDays: { type: Type.NUMBER },
                    status: { type: Type.STRING }
                  },
                  required: ["name", "delayDays", "status"]
                }
              },
              suggestedBufferHours: { type: Type.INTEGER },
              bufferExplanation: { type: Type.STRING },
              originalEta: { type: Type.STRING },
              adjustedEta: { type: Type.STRING, description: "Format: YYYY-MM-DD HH:MM UTC" },
              riskLevel: { type: Type.STRING, description: "Low, Medium, or High" },
              geopoliticalThreatImpact: { type: Type.STRING }
            },
            required: [
              "analyzedAt", "shipmentId", "congestionIndex", "globalMaritimeStatus", 
              "activeChokepointDelays", "suggestedBufferHours", "bufferExplanation", 
              "originalEta", "adjustedEta", "riskLevel", "geopoliticalThreatImpact"
            ]
          }
        }
      });

      const parsed = JSON.parse(response.text);
      res.json({ result: parsed });
    } catch (error: any) {
      console.error("Gemini AI congestion buffer sentinel error:", error);
      res.json({ result: fallback });
    }
  });


  // AI Document Classification & Automated Sorting
  app.post("/api/ai/classify-document", async (req, res) => {
    const { documentName, documentType, notes, existingFolders } = req.body;

    // Build the robust rule-based fallback
    let fallbackFolderId = "";
    let fallbackCreateNewFolder = false;
    let fallbackNewFolder: any = null;
    let fallbackReasoning = "";

    const nameLower = (documentName || "").toLowerCase();
    const notesLower = (notes || "").toLowerCase();
    const typeLower = (documentType || "").toLowerCase();

    // Helper to find existing folder by name
    const findExistingByName = (name: string) => {
      return (existingFolders || []).find((f: any) => f.name.toLowerCase() === name.toLowerCase());
    };

    if (
      nameLower.includes("invoice") || 
      nameLower.includes("billing") || 
      nameLower.includes("payment") || 
      nameLower.includes("commercial_invoice") ||
      notesLower.includes("invoice") ||
      notesLower.includes("billing") ||
      typeLower.includes("invoice")
    ) {
      const existing = findExistingByName("Invoices");
      if (existing) {
        fallbackFolderId = existing.id;
        fallbackReasoning = "Matched existing folder 'Invoices' based on keyword analysis of the document title and notes.";
      } else {
        fallbackCreateNewFolder = true;
        fallbackNewFolder = {
          name: "Invoices",
          category: "other",
          description: "Automated folder for billing and invoice records."
        };
        fallbackReasoning = "No existing invoice folder found. Identified billing terminology; created new 'Invoices' folder.";
      }
    } else if (
      nameLower.includes("customs") || 
      nameLower.includes("clearance") || 
      nameLower.includes("declaration") || 
      nameLower.includes("origin") || 
      notesLower.includes("customs") ||
      notesLower.includes("duty") ||
      typeLower.includes("customs") || 
      typeLower.includes("origin")
    ) {
      const existing = findExistingByName("Customs");
      if (existing) {
        fallbackFolderId = existing.id;
        fallbackReasoning = "Matched existing folder 'Customs' based on regulatory, clearance, or origin keywords.";
      } else {
        fallbackCreateNewFolder = true;
        fallbackNewFolder = {
          name: "Customs",
          category: "other",
          description: "Automated folder for customs declarations and clearances."
        };
        fallbackReasoning = "Regulatory or customs declaration detected; generated new 'Customs' folder for compliance.";
      }
    } else if (
      nameLower.includes("logistics") || 
      nameLower.includes("bol") || 
      nameLower.includes("awb") || 
      nameLower.includes("lading") || 
      nameLower.includes("packing") || 
      nameLower.includes("delivery") || 
      nameLower.includes("carrier") ||
      notesLower.includes("logistics") ||
      notesLower.includes("shipping") ||
      typeLower.includes("lading") || 
      typeLower.includes("packing")
    ) {
      const existing = findExistingByName("Logistics");
      if (existing) {
        fallbackFolderId = existing.id;
        fallbackReasoning = "Matched existing folder 'Logistics' based on shipping, lading, or transport terms.";
      } else {
        fallbackCreateNewFolder = true;
        fallbackNewFolder = {
          name: "Logistics",
          category: "other",
          description: "Automated folder for logistics, packing, and shipping manifests."
        };
        fallbackReasoning = "Transportation or packing terms detected; generated new 'Logistics' folder.";
      }
    } else {
      let matched = false;
      for (const f of (existingFolders || [])) {
        if (nameLower.includes(f.name.toLowerCase()) || (f.description && f.description.toLowerCase().includes(nameLower))) {
          fallbackFolderId = f.id;
          fallbackReasoning = `Automatically matched to existing folder '${f.name}' based on contextual relevance.`;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const existing = findExistingByName("General Docs");
        if (existing) {
          fallbackFolderId = existing.id;
          fallbackReasoning = "No specific categories matched. Assigned to existing 'General Docs' folder.";
        } else {
          fallbackCreateNewFolder = true;
          fallbackNewFolder = {
            name: "General Docs",
            category: "other",
            description: "General container for miscellaneous shipping records."
          };
          fallbackReasoning = "No keyword pattern matched; created a general folder to organize this document.";
        }
      }
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({
          folderId: fallbackFolderId,
          createNewFolder: fallbackCreateNewFolder,
          newFolder: fallbackNewFolder,
          reasoning: `${fallbackReasoning} (Rule-Based Classification)`
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are WebCargo's AI Document Compliance & Sorting Agent.
A user has uploaded a shipping document with the following metadata:
- Document Title: "${documentName}"
- Document Type Classification: "${documentType}"
- Compliance/General Notes: "${notes}"

Currently defined custom folders:
${JSON.stringify(existingFolders)}

Analyze the document's characteristics and determine the most appropriate custom folder for it.
- If one of the existing folders matches (semantically or directly, e.g. a folder named 'Invoices' or 'Customs' or 'Logistics' or relevant client/project names), return its 'id' in the 'folderId' field. Set 'createNewFolder' to false.
- If none of the existing folders is a good semantic fit, decide whether to create a new folder named 'Invoices', 'Customs', 'Logistics', or another highly descriptive category based on the content (e.g. billing -> 'Invoices', declarations -> 'Customs', shipments/AWB -> 'Logistics'). Set 'createNewFolder' to true, and provide the 'newFolder' properties.
- Provide a clear, professional, one-sentence reasoning explanation for your choice in the 'reasoning' field.

You must reply in the exact JSON schema requested.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              folderId: { type: Type.STRING, description: "ID of an existing folder if a match was found, otherwise null or empty string." },
              createNewFolder: { type: Type.BOOLEAN, description: "Whether to create a new folder." },
              newFolder: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of the new folder to create, e.g. 'Invoices', 'Customs', or 'Logistics'." },
                  category: { type: Type.STRING, description: "Must be one of 'project', 'year', 'client', or 'other'." },
                  description: { type: Type.STRING, description: "A brief description of why this folder is created and what it contains." }
                },
                required: ["name", "category", "description"]
              },
              reasoning: { type: Type.STRING, description: "A professional one-sentence reasoning explaining the categorization." }
            },
            required: ["createNewFolder", "reasoning"]
          }
        }
      });

      const parsed = JSON.parse(response.text);
      res.json(parsed);
    } catch (error: any) {
      console.error("Gemini AI document classification error:", error);
      res.json({
        folderId: fallbackFolderId,
        createNewFolder: fallbackCreateNewFolder,
        newFolder: fallbackNewFolder,
        reasoning: `${fallbackReasoning} (Service Fallback Match)`
      });
    }
  });


  // AI-powered Remediation Playbook for KPI deviations and supply chain bottlenecks
  app.post("/api/ai/remediation-playbook", async (req, res) => {
    const { activeIncident, activeAlerts, threshold } = req.body;

    const fallbackPlaybooks: Record<string, string> = {
      none: "### 🟢 System Operations Nominal\n- **Status:** All KPIs are currently tracking within the established 30-day moving average bounds.\n- **Action Items:** Maintain current booking distribution. Keep standard 10-day advance booking windows active.",
      suez: `### 🔴 Suez Canal Bypass Remediation Playbook
- **Immediate Action: Route-to-Mode Shift**
  - Pivot 15% of high-priority urgent European electronics shipments from Ocean to Sea-Air transit via Dubai (DXB). This reduces transit time from 38.4 days to 14.2 days.
  - For non-urgent cargo, accept the Cape of Good Hope slower-steaming transit. Renegotiate container demurrage terms with Maersk to account for the extended duration.
- **Contract & Bunker Hedging**
  - Activate fuel-hedging clauses in existing carrier contracts to insulate from the peak season surcharge increase.
  - Review carrier SLA penalties for transit deviation; current deviation (+43.3%) exceeds standard bilateral tolerances by 23.3%.`,
      strike: `### 🔴 Port Terminal Labor Strike Remediation Playbook
- **Immediate Action: Staging Diversion**
  - Divert inbound cargo manifest from congested JFK/Rotterdam terminals to regional inland hubs. Utilize fast-track rail and priority truck brokerage slots for final-mile dispatch.
  - Establish a 48-hour pre-clearance window with custom brokers to bypass terminal warehouse staging dwell times.
- **Carrier Backlog Management**
  - Split shipment density across Emirates SkyCargo and Lufthansa to exploit spot container space.
  - Implement real-time geo-tracking on all active containers in transit to monitor localized dwell times.`,
      surcharge: `### 🟡 Peak Surcharge Mitigation Strategy
- **Immediate Action: Volume Consolidation**
  - Consolidate twice-weekly LCL (Less than Container Load) shipments into single weekly FCL (Full Container Load) containers to gain volume discount rates and lower bunker surcharges.
  - Audit spot carrier rates against rate sheet contract tariffs to ensure surcharge indexes conform to contractual caps.`
    };

    const fallback = fallbackPlaybooks[activeIncident || 'none'] || fallbackPlaybooks['none'];

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({ playbook: fallback });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are WebCargo's Executive Supply Chain Optimization Officer & Sentinel.
A critical anomaly has triggered on our logistics dashboard.
Active Anomaly State: "${activeIncident || 'none'}"
Custom Deviation Threshold Trigger: ${threshold}%
Active deviating metrics: ${JSON.stringify(activeAlerts)}

Provide a highly professional, operational executive mitigation playbook covering:
1. **Root Cause Analysis:** A brief summary of why these metrics are deviating from their 30-day moving average.
2. **Immediate Remediation Tactics:** Specific actionable steps (e.g., modal shifts, regional port diversion, alternative carriers like Emirates SkyCargo or Maersk) to lower the transit times or freight spend.
3. **Financial & Carbon Mitigation:** Suggestions to hedge surcharges or preserve carbon savings.
Use clear, beautiful Markdown with professional formatting. Make the suggestions highly realistic, mentioning actual logistics practices.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ playbook: response.text });
    } catch (error: any) {
      console.error("Gemini AI playbook error:", error);
      res.json({ playbook: fallback });
    }
  });


  // Vite middleware setup for development, static for production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WebCargo backend running on http://localhost:${PORT}`);
  });
}

startServer();
