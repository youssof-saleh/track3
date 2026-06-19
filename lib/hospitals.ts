import type { PackageTier } from "./types";

export type HospitalProvider = {
  id: string;
  name: string;
  aliases: string[];
  city: string;
  address: string;
  supportedNetworks: string[];
  packageTiers: PackageTier[];
  specialties: string[];
  covered: boolean;
  mapPosition: {
    x: number;
    y: number;
  };
};

export const HOSPITALS: HospitalProvider[] = [
  {
    id: "dallah-riyadh",
    name: "Dallah Hospital",
    aliases: ["dallah", "dallah hospital", "dallah riyadh", "دله", "مستشفى دله", "مستشفي دله"],
    city: "Riyadh",
    address: "King Fahd Road, Riyadh",
    supportedNetworks: ["3", "6", "7"],
    packageTiers: ["Silver", "Gold", "Diamond"],
    specialties: ["Emergency", "Maternity", "Pediatrics", "Surgery"],
    covered: true,
    mapPosition: { x: 54, y: 39 },
  },
  {
    id: "sulaiman-habib-riyadh",
    name: "Dr. Sulaiman Al Habib Medical Center",
    aliases: ["habib", "sulaiman al habib", "dr sulaiman", "سليمان الحبيب", "الحبيب"],
    city: "Riyadh",
    address: "Olaya District, Riyadh",
    supportedNetworks: ["6", "7"],
    packageTiers: ["Gold", "Diamond"],
    specialties: ["Cardiology", "Maternity", "Optical", "Emergency"],
    covered: true,
    mapPosition: { x: 63, y: 30 },
  },
  {
    id: "al-hammadi-riyadh",
    name: "Al Hammadi Hospital",
    aliases: ["hammadi", "al hammadi", "الحمادي", "مستشفى الحمادي"],
    city: "Riyadh",
    address: "Al Olaya, Riyadh",
    supportedNetworks: ["1", "3", "6"],
    packageTiers: ["Silver", "Gold"],
    specialties: ["Emergency", "Dental", "Outpatient"],
    covered: true,
    mapPosition: { x: 43, y: 54 },
  },
  {
    id: "king-faisal-specialist",
    name: "King Faisal Specialist Hospital",
    aliases: ["king faisal", "faisal specialist", "التخصصي", "الملك فيصل"],
    city: "Riyadh",
    address: "Al Maather, Riyadh",
    supportedNetworks: ["7"],
    packageTiers: ["Diamond"],
    specialties: ["Oncology", "Transplant", "Surgery"],
    covered: true,
    mapPosition: { x: 35, y: 35 },
  },
  {
    id: "saudi-german-jeddah",
    name: "Saudi German Hospital",
    aliases: ["saudi german", "german hospital", "السعودي الالماني", "السعودي الألماني"],
    city: "Jeddah",
    address: "Al Zahra District, Jeddah",
    supportedNetworks: ["3", "6", "7"],
    packageTiers: ["Silver", "Gold", "Diamond"],
    specialties: ["Emergency", "Maternity", "Pediatrics"],
    covered: true,
    mapPosition: { x: 58, y: 61 },
  },
  {
    id: "mouwasat-dammam",
    name: "Mouwasat Hospital",
    aliases: ["mouwasat", "المواساة", "مستشفى المواساة"],
    city: "Dammam",
    address: "Dammam Corniche Road",
    supportedNetworks: ["R", "S", "1", "3"],
    packageTiers: ["Bronze", "Silver"],
    specialties: ["Emergency", "Outpatient", "Dental"],
    covered: true,
    mapPosition: { x: 48, y: 66 },
  },
  {
    id: "sample-north-clinic",
    name: "North Riyadh Family Clinic",
    aliases: ["north riyadh clinic", "family clinic", "عيادة شمال الرياض"],
    city: "Riyadh",
    address: "Northern Ring Branch Road, Riyadh",
    supportedNetworks: ["M", "R", "S"],
    packageTiers: ["Basic", "Bronze"],
    specialties: ["Outpatient", "Vaccinations", "Telemedicine"],
    covered: true,
    mapPosition: { x: 71, y: 47 },
  },
  {
    id: "sample-uncovered",
    name: "Independent Wellness Center",
    aliases: ["independent wellness", "wellness center"],
    city: "Khobar",
    address: "Prince Faisal Bin Fahd Road, Khobar",
    supportedNetworks: [],
    packageTiers: [],
    specialties: ["Optical", "Dental"],
    covered: false,
    mapPosition: { x: 31, y: 70 },
  },
];
