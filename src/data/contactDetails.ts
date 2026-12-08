// Stella College contact details, shared by the footer (FooterOne.tsx) and the mobile menu
// (MobileSidebar.tsx). Change them here so both stay the same.

export const CONTACT_EMAIL = "info@stellacollege.edu.au";

export const CONTACT_PHONES = [
  { label: "Toll free", display: "1800 069 877", tel: "1800069877" },
  { label: "South Australia & Adelaide", display: "(08) 7100 1320", tel: "0871001320" },
  { label: "Victoria", display: "(03) 9001 9118", tel: "0390019118" },
  { label: "All other", display: "0411 620 815", tel: "0411620815" },
] as const;

export const OFFICE_LOCATIONS = [
  {
    state: "Victoria",
    locations: [
      "609/365 Little Collins Street, Melbourne VIC 3000",
      "36 Western Road, Cohuna VIC 3568",
    ],
  },
  {
    state: "Western Australia",
    locations: [
      "22 Ormsby Terrace, Mandurah WA 6210",
      "19–21 Kent Street, Busselton WA",
      "Lake Grace CRC, Corner Bishop St & School Place, Lake Grace WA 6353",
      "Suite 9, 110 Hay Street, Subiaco WA 6008",
      "UCMAS Building, Shop 2, 323 Durlacher Street , Geraldton, WA 6530",
    ],
  },
];
