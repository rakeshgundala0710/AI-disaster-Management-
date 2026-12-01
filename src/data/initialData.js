export const INITIAL_DISASTERS = [
  {
    id: "DIS-2026-001",
    title: "Coastal Super Cyclone 'Varun'",
    type: "Cyclone",
    severity: "Critical",
    riskScore: 94,
    location: "Bay Coastal Sector, Odisha",
    region: "East Zone",
    coordinates: [19.8135, 85.8312],
    peopleAffected: 450000,
    magnitude: 4.8, // Category equivalent
    rainfallLevel: 320, // mm
    windSpeed: 185, // km/h
    populationDensity: 720, // per sq km
    infrastructureDamage: 88, // %
    status: "Active",
    reportedAt: "2026-11-02T14:30:00Z",
    description: "Extremely severe cyclonic storm making landfall with wind gusts up to 210 km/h and catastrophic storm surges.",
    recommendedActions: [
      "Immediate evacuation of 12 coastal taluks",
      "Deploy 45 NDRF flood response boats",
      "Stage 500 MT emergency food & water pods",
      "Cut electrical grid in sector 4 to prevent electrocution"
    ],
    allocatedResources: {
      ambulances: 40,
      medicalTeams: 18,
      rescueTeams: 25,
      fireTrucks: 15,
      foodSupplies: 8500,
      waterSupplies: 12000,
      rescueEquipment: 70,
      temporaryShelters: 450
    }
  },
  {
    id: "DIS-2026-002",
    title: "Chamoli Flash Flood & Dam Overflow",
    type: "Flood",
    severity: "Critical",
    riskScore: 91,
    location: "Alaknanda Basin, Uttarakhand",
    region: "North Zone",
    coordinates: [30.5539, 79.5660],
    peopleAffected: 85000,
    magnitude: 0,
    rainfallLevel: 290,
    windSpeed: 45,
    populationDensity: 310,
    infrastructureDamage: 82,
    status: "Active",
    reportedAt: "2026-11-03T02:15:00Z",
    description: "Glacial lake outburst triggered sudden flash floods washing away two arterial bridges and inundating 14 riverside settlements.",
    recommendedActions: [
      "Aerial winch rescue for cut-off hamlets",
      "Deploy satellite water level sensors",
      "Dispatch mountain rescue teams with inflatable rafts"
    ],
    allocatedResources: {
      ambulances: 15,
      medicalTeams: 12,
      rescueTeams: 20,
      fireTrucks: 6,
      foodSupplies: 4000,
      waterSupplies: 6000,
      rescueEquipment: 45,
      temporaryShelters: 220
    }
  },
  {
    id: "DIS-2026-003",
    title: "Faultline Tremor Mw 6.4",
    type: "Earthquake",
    severity: "High",
    riskScore: 78,
    location: "Bhuj Industrial District, Gujarat",
    region: "West Zone",
    coordinates: [23.2420, 69.6669],
    peopleAffected: 120000,
    magnitude: 6.4, // Richter scale
    rainfallLevel: 0,
    windSpeed: 18,
    populationDensity: 580,
    infrastructureDamage: 64,
    status: "Active",
    reportedAt: "2026-11-03T05:40:00Z",
    description: "Shallow seismic event with focal depth of 12km; multiple residential collapses reported in older municipal sectors.",
    recommendedActions: [
      "Acoustic life-detector deployment in collapsed structures",
      "Mobile trauma field hospital setup",
      "Gas pipeline isolation inspect"
    ],
    allocatedResources: {
      ambulances: 25,
      medicalTeams: 14,
      rescueTeams: 16,
      fireTrucks: 18,
      foodSupplies: 3500,
      waterSupplies: 5000,
      rescueEquipment: 30,
      temporaryShelters: 180
    }
  },
  {
    id: "DIS-2026-004",
    title: "Western Ghats Monsoon Landslide",
    type: "Landslide",
    severity: "High",
    riskScore: 72,
    location: "Wayanad Highland Pass, Kerala",
    region: "South Zone",
    coordinates: [11.6854, 76.1320],
    peopleAffected: 32000,
    magnitude: 0,
    rainfallLevel: 245,
    windSpeed: 38,
    populationDensity: 420,
    infrastructureDamage: 58,
    status: "Active",
    reportedAt: "2026-11-02T22:10:00Z",
    description: "Massive debris flow blocked National Highway 766, isolating three hillside tea estate villages.",
    recommendedActions: [
      "Heavy excavator drone reconnaissance",
      "Canine search teams for trapped survivors",
      "Temporary Bailey bridge construction"
    ],
    allocatedResources: {
      ambulances: 12,
      medicalTeams: 8,
      rescueTeams: 14,
      fireTrucks: 4,
      foodSupplies: 2200,
      waterSupplies: 3500,
      rescueEquipment: 25,
      temporaryShelters: 120
    }
  },
  {
    id: "DIS-2026-005",
    title: "Heavy Rainfall & Flash Surge Alert",
    type: "Heavy Rainfall",
    severity: "Medium",
    riskScore: 56,
    location: "Barak Valley Catchment, Assam",
    region: "Northeast Zone",
    coordinates: [24.8333, 92.7789],
    peopleAffected: 32000,
    magnitude: 0,
    rainfallLevel: 195,
    windSpeed: 38,
    populationDensity: 420,
    infrastructureDamage: 38,
    status: "Active",
    reportedAt: "2026-11-01T11:00:00Z",
    description: "IMD warning issued for continuous intense precipitation exceeding 190mm in 24 hours with rising river runoff levels.",
    recommendedActions: [
      "Position emergency inflatable rafts in low-lying sectors",
      "Issue localized flood alert warnings to 24 riverine gram panchayats",
      "Pre-position 50 MT grain pods at elevated block headquarters"
    ],
    allocatedResources: {
      ambulances: 10,
      medicalTeams: 6,
      rescueTeams: 12,
      fireTrucks: 4,
      foodSupplies: 2400,
      waterSupplies: 4500,
      rescueEquipment: 28,
      temporaryShelters: 140
    }
  },
  {
    id: "DIS-2026-006",
    title: "Brahmaputra Lowland Inundation",
    type: "Flood",
    severity: "Medium",
    riskScore: 48,
    location: "Kaziranga Buffer Zone, Assam",
    region: "North-East Zone",
    coordinates: [26.5775, 93.1711],
    peopleAffected: 54000,
    magnitude: 0,
    rainfallLevel: 180,
    windSpeed: 25,
    populationDensity: 340,
    infrastructureDamage: 39,
    status: "Active",
    reportedAt: "2026-11-02T08:00:00Z",
    description: "River flowing 1.2m above danger level; agricultural fields inundated, livestock and fringe communities relocated to highlands.",
    recommendedActions: [
      "Deploy motorboat rescue patrols",
      "Purification tablet distribution",
      "Cattle fodder supply logistics"
    ],
    allocatedResources: {
      ambulances: 8,
      medicalTeams: 6,
      rescueTeams: 10,
      fireTrucks: 2,
      foodSupplies: 3000,
      waterSupplies: 5000,
      rescueEquipment: 20,
      temporaryShelters: 150
    }
  },
  {
    id: "DIS-2026-007",
    title: "Urban Waterlogging & Drain Choke",
    type: "Flood",
    severity: "Low",
    riskScore: 26,
    location: "Central Commercial Ward, Bengaluru",
    region: "South Zone",
    coordinates: [12.9716, 77.5946],
    peopleAffected: 12000,
    magnitude: 0,
    rainfallLevel: 95,
    windSpeed: 20,
    populationDensity: 11200,
    infrastructureDamage: 14,
    status: "Monitoring",
    reportedAt: "2026-11-03T06:00:00Z",
    description: "Localized underpass submergence and commercial basement water ingress after 3 hours of intense cloudburst.",
    recommendedActions: [
      "High-power submersible dewatering pumps",
      "Traffic diversions on Ring Road",
      "Stormwater drain clearance teams"
    ],
    allocatedResources: {
      ambulances: 4,
      medicalTeams: 2,
      rescueTeams: 4,
      fireTrucks: 5,
      foodSupplies: 500,
      waterSupplies: 1000,
      rescueEquipment: 8,
      temporaryShelters: 20
    }
  }
];

export const INITIAL_RESOURCE_INVENTORY = {
  ambulances: {
    name: "Ambulances",
    category: "Medical",
    total: 180,
    allocated: 105,
    unit: "Vehicles",
    icon: "Truck",
    status: "Normal",
    color: "#3B82F6"
  },
  medicalTeams: {
    name: "Medical Teams",
    category: "Medical",
    total: 90,
    allocated: 60,
    unit: "Squads (6 per squad)",
    icon: "HeartPulse",
    status: "Strained",
    color: "#EC4899"
  },
  rescueTeams: {
    name: "Rescue Teams",
    category: "Search & Rescue",
    total: 120,
    allocated: 83,
    unit: "Battalions",
    icon: "Users",
    status: "Strained",
    color: "#8B5CF6"
  },
  fireTrucks: {
    name: "Fire Trucks",
    category: "Tactical Response",
    total: 80,
    allocated: 54,
    unit: "Tenders",
    icon: "Flame",
    status: "Normal",
    color: "#EF4444"
  },
  foodSupplies: {
    name: "Food Supplies",
    category: "Relief Logistics",
    total: 40000,
    allocated: 22900,
    unit: "Ration Kits (7-Day)",
    icon: "PackageCheck",
    status: "Normal",
    color: "#10B981"
  },
  waterSupplies: {
    name: "Water Supplies",
    category: "Relief Logistics",
    total: 60000,
    allocated: 36500,
    unit: "Liters / Containers",
    icon: "Droplets",
    status: "Normal",
    color: "#06B6D4"
  },
  rescueEquipment: {
    name: "Rescue Equipment",
    category: "Gear & Tools",
    total: 350,
    allocated: 213,
    unit: "Boats, Cutters, Drones",
    icon: "ShieldAlert",
    status: "Strained",
    color: "#F59E0B"
  },
  temporaryShelters: {
    name: "Temporary Shelters",
    category: "Shelter Logistics",
    total: 2000,
    allocated: 1200,
    unit: "All-Weather Tents",
    icon: "Home",
    status: "Normal",
    color: "#64748B"
  }
};

export const INITIAL_RESOURCE_ALLOCATIONS = [
  {
    id: "ALLOC-8801",
    disasterId: "DIS-2026-001",
    disasterTitle: "Coastal Super Cyclone 'Varun'",
    resourceCategory: "rescueEquipment",
    resourceName: "Rescue Equipment",
    quantity: 25,
    destination: "Puri Coastal Command Post",
    priority: "Urgent",
    status: "Dispatched",
    requestedBy: "Collector Office Puri",
    allocatedAt: "2026-11-02T16:45:00Z",
    eta: "45 mins"
  },
  {
    id: "ALLOC-8802",
    disasterId: "DIS-2026-001",
    disasterTitle: "Coastal Super Cyclone 'Varun'",
    resourceCategory: "foodSupplies",
    resourceName: "Food Supplies",
    quantity: 3500,
    destination: "Bhubaneswar Airfield Hub",
    priority: "High",
    status: "Completed",
    requestedBy: "State Disaster Relief Authority",
    allocatedAt: "2026-11-02T18:00:00Z",
    eta: "Arrived"
  },
  {
    id: "ALLOC-8803",
    disasterId: "DIS-2026-002",
    disasterTitle: "Chamoli Flash Flood & Dam Overflow",
    resourceCategory: "medicalTeams",
    resourceName: "Medical Teams",
    quantity: 6,
    destination: "Joshimath Helipad Hospital",
    priority: "Urgent",
    status: "Dispatched",
    requestedBy: "Chief Medical Officer Chamoli",
    allocatedAt: "2026-11-03T04:20:00Z",
    eta: "25 mins"
  },
  {
    id: "ALLOC-8804",
    disasterId: "DIS-2026-003",
    disasterTitle: "Bhuj Earthquake Mw 6.4",
    resourceCategory: "ambulances",
    resourceName: "Ambulances",
    quantity: 12,
    destination: "Bhuj Civil Hospital Sector 2",
    priority: "Urgent",
    status: "Pending",
    requestedBy: "District Emergency Operations Center",
    allocatedAt: "2026-11-03T06:15:00Z",
    eta: "60 mins"
  },
  {
    id: "ALLOC-8805",
    disasterId: "DIS-2026-004",
    disasterTitle: "Wayanad Highland Pass Landslide",
    resourceCategory: "rescueTeams",
    resourceName: "Rescue Teams",
    quantity: 5,
    destination: "Meppadi Base Camp",
    priority: "High",
    status: "Dispatched",
    requestedBy: "Kerala SDRF Command",
    allocatedAt: "2026-11-03T01:30:00Z",
    eta: "15 mins"
  }
];

export const INITIAL_TEAMS = [
  {
    id: "TEAM-NDRF-01",
    name: "NDRF 4th Battalion Bravo",
    type: "Search & Rescue",
    leader: "Cmdt. Rajesh Sharma",
    assignedLocation: "Puri Coastal Zone, Odisha",
    status: "Deployed",
    currentTask: "Conducting sea-surge boat evacuations and fallen tree clearance",
    contact: "+91 98450 11201",
    membersCount: 42,
    specialization: "Cyclonic & Flood Operations",
    lastCheckIn: "10 mins ago"
  },
  {
    id: "TEAM-MED-04",
    name: "Rapid Trauma Mobile Unit Alpha",
    type: "Medical Corps",
    leader: "Dr. Ananya Sen, MD",
    assignedLocation: "Joshimath High Altitude Post, UK",
    status: "Deployed",
    currentTask: "Treating flash flood hypothermia & crush trauma victims",
    contact: "+91 97120 33490",
    membersCount: 16,
    specialization: "Triage & Emergency Surgery",
    lastCheckIn: "5 mins ago"
  },
  {
    id: "TEAM-FIRE-09",
    name: "Hazmat & Industrial Extinguish Unit",
    type: "Fire & Rescue",
    leader: "Capt. Vikram Patel",
    assignedLocation: "Bhuj GIDC Industrial Hub, Gujarat",
    status: "Deployed",
    currentTask: "Inspecting cracked chemical pipelines post-earthquake",
    contact: "+91 94220 88712",
    membersCount: 24,
    specialization: "Structural Fire & Hazardous Materials",
    lastCheckIn: "18 mins ago"
  },
  {
    id: "TEAM-LOG-02",
    name: "Air Logistics & Supply Drops",
    type: "Logistics",
    leader: "Wing Cmdr. Tarun Verma",
    assignedLocation: "Bhubaneswar Air Base",
    status: "Available",
    currentTask: "Readying 20 tons of dry rations and chlorine purification kits",
    contact: "+91 93310 44521",
    membersCount: 30,
    specialization: "Helicopter Winch & Cargo Airdrop",
    lastCheckIn: "2 mins ago"
  },
  {
    id: "TEAM-GEO-03",
    name: "Slope Stability & Drone Recon Unit",
    type: "Technical & Aerial",
    leader: "Eng. Meera Nair",
    assignedLocation: "Wayanad Chooramala Ridge",
    status: "Deployed",
    currentTask: "LiDAR mapping of active landslide mudflow trajectory",
    contact: "+91 98200 99413",
    membersCount: 12,
    specialization: "Geological Sensors & Thermal Drone Recon",
    lastCheckIn: "12 mins ago"
  },
  {
    id: "TEAM-SHEL-07",
    name: "Civil Relief Shelter Contingent",
    type: "Shelter & Sanitation",
    leader: "Ramesh Deshmukh",
    assignedLocation: "Cuttack Safe Stadium Compound",
    status: "On Standby",
    currentTask: "Preparing 400 sanitary tent units for displaced coastal families",
    contact: "+91 98765 43210",
    membersCount: 35,
    specialization: "Rapid Camp Construction & Potable Water Grid",
    lastCheckIn: "25 mins ago"
  }
];

export const INITIAL_ALERTS = [
  {
    id: "ALT-901",
    title: "RED ALERT: Catastrophic Cyclone Landfall",
    message: "Super Cyclone Varun has crossed coordinates 19.8N 85.8E. Mandatory immediate shelter in cyclone shelters.",
    severity: "Critical",
    disasterId: "DIS-2026-001",
    timestamp: "2026-11-03T07:15:00Z",
    source: "India Meteorological Dept & Aegis AI Early Warning",
    acknowledged: false
  },
  {
    id: "ALT-902",
    title: "FLASH FLOOD SURGE WARNING",
    message: "Dam water release exceeding 45,000 cusecs downstream in Alaknanda basin. Low lying sectors evacuate immediately.",
    severity: "Critical",
    disasterId: "DIS-2026-002",
    timestamp: "2026-11-03T06:30:00Z",
    source: "Central Water Commission",
    acknowledged: false
  },
  {
    id: "ALT-903",
    title: "AFTERSHOCK ADVISORY - BHUJ REGION",
    message: "Seismographs detected 3 aftershocks (Mw 4.1 to 4.5). Citizens are advised to vacate visibly cracked structures.",
    severity: "High",
    disasterId: "DIS-2026-003",
    timestamp: "2026-11-03T05:55:00Z",
    source: "National Seismological Network",
    acknowledged: true
  },
  {
    id: "ALT-904",
    title: "HIGHWAY 766 BLOCKED BY LANDSLIDE",
    message: "Debris avalanche at km 42 has completely closed vehicular transit. Emergency vehicles route through Mananthavady.",
    severity: "High",
    disasterId: "DIS-2026-004",
    timestamp: "2026-11-03T03:10:00Z",
    source: "State Highway Police",
    acknowledged: true
  },
  {
    id: "ALT-905",
    title: "SMOKE & PARTICULATE WARNING",
    message: "Air Quality Index exceeds 380 around Similipal Forest periphery. Vulnerable groups stay indoors.",
    severity: "Medium",
    disasterId: "DIS-2026-005",
    timestamp: "2026-11-02T19:00:00Z",
    source: "State Pollution Control Board",
    acknowledged: true
  }
];

export const REGIONAL_STATISTICS = [
  { region: "East Zone", activeDisasters: 2, peopleAffected: 459500, criticalLevel: 94, resourcesDeployed: 312 },
  { region: "North Zone", activeDisasters: 1, peopleAffected: 85000, criticalLevel: 91, resourcesDeployed: 125 },
  { region: "West Zone", activeDisasters: 1, peopleAffected: 120000, criticalLevel: 78, resourcesDeployed: 145 },
  { region: "South Zone", activeDisasters: 2, peopleAffected: 44000, criticalLevel: 72, resourcesDeployed: 88 },
  { region: "North-East Zone", activeDisasters: 1, peopleAffected: 54000, criticalLevel: 48, resourcesDeployed: 62 }
];

export const RESPONSE_ACTIVITY_TIMELINE = [
  { time: "07:35 AM", title: "Helicopter Air-Drop Completed", desc: "4.5 tons of emergency medical kits dropped at Chamoli Sector 3", type: "success" },
  { time: "06:50 AM", title: "Critical Alert Broadcasted", desc: "Varun Cyclone Category 5 wind alerts dispatched to 1.8M mobile devices", type: "critical" },
  { time: "05:40 AM", title: "Earthquake Detected", desc: "Mw 6.4 tremor recorded at 12km depth near Bhuj, NDRF alerted", type: "warning" },
  { time: "04:15 AM", title: "Resource Allocation Dispatched", desc: "25 Inflatable rescue boats and 6 medical teams routed to Puri coastline", type: "info" },
  { time: "02:20 AM", title: "Dam Sluice Gates Opened", desc: "Dam authorities initiated controlled flood discharge of 30,000 cusecs", type: "warning" }
];

