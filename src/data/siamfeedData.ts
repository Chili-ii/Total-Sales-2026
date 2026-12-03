export type NavScreen = 'dashboard' | 'invoices' | 'reports' | 'contacts';
export type PeriodType = 'monthly' | 'yearly' | 'daily';
export type SplitMode = 'compare' | 'route' | 'sales';
export type CustomerGrade = 'A' | 'B' | 'C';
export type InvoiceStatus = 'overdue' | 'due_soon' | 'paid';

export interface ChartDatum {
  label: string;
  sales: number;
  out: number;
}

export interface BreakdownRow {
  id: string;
  name: string;
  sales: number;
  out: number;
}

export interface InvoiceRecord {
  id: string;
  invNumber: string;
  customerName: string;
  taxId: string;
  route: string;
  salesRep: string;
  creditDays: number;
  grade: CustomerGrade;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  status: InvoiceStatus;
  receiptNo?: string;
  lastPaymentDate?: string;
  note?: string;
}

export interface CloudSnapshot {
  id: string;
  version: string;
  project: string;
  createdAt: string;
  createdBy: string;
  totalSales: number;
  totalPaid: number;
  totalOutstanding: number;
  invoiceCount: number;
  note: string;
}

export interface SalesContact {
  id: string;
  key: string;
  name: string;
  role: string;
  department: 'sales' | 'marketing' | 'credit';
  routes: string[];
  phone: string;
  lineId: string;
  email: string;
  monthlyTarget: number;
  actualSales: number;
  outstanding: number;
  activeCustomers: number;
}

export const STITCH_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAUTJE83Gdf41prno8OnvyOEHmOIaNd0wyl1-0LgVJNJacCVfnhb6ojuQBw_RiZzX1xRkLEL8I77B15OCvYXAEUSSMt4GPWevDi5aO5-lCnPwX6L4MfIMtU1CZEVTGdIbIg8lwG1S8XfG35nyTaWmr6dJbcAhqA_f_E4Wk6LgiYItlENbgOy_vSJ93M_ouKx59iv4B0UBOPsCtLES69DEd8md2Ux31erTl9sXMQ5CGBLYpxc40pqN-cHF03';

export const LOCAL_LOGO_FALLBACK = '/src/assets/images/siamfeed_rooster_logo_1796281722211.jpg';

export const BASE_KPIS = {
  yearlySales: 304698878,
  paidGradeA: 297927003,
  outstandingTotal: 5622180,
  dailyLatest: 1058365,
  novTotal: 25863519,
  gradeARate: 97.78,
  gradeACount: 812,
  gradeBCount: 94,
  gradeBAmount: 1163572,
  gradeCCount: 28,
  gradeCAmount: 4458608,
};

export const ROUTE_OPTIONS = [
  { value: 'all', label: 'ทุกสายรถ (รวมทั้งหมด)' },
  { value: 'รามอินทรา', label: 'สายรถ รามอินทรา' },
  { value: 'รามคำแหง', label: 'สายรถ รามคำแหง' },
  { value: 'เซลล์', label: 'สายรถ เซลล์' },
  { value: 'ธนบุรี', label: 'สายรถ ธนบุรี' },
  { value: 'รัชดา', label: 'สายรถ รัชดา' },
  { value: 'บางแค', label: 'สายรถ บางแค' },
  { value: 'ปทุมธานี', label: 'สายรถ ปทุมธานี' },
  { value: 'บางบัวทอง', label: 'สายรถ บางบัวทอง' },
];

export const SALES_OPTIONS = [
  { value: 'all', label: 'เซลล์ทั้งหมด' },
  { value: 'จันทร์จิรา', label: 'น.ส. จันทร์จิรา เอกปัชชา' },
  { value: 'อภิวัฒน์', label: 'นายอภิวัฒน์ จันทร์เที่ยง' },
  { value: 'ชยุติ', label: 'นายชยุติ สุทธิโมกข์' },
  { value: 'ณัฏฐนนท์', label: 'นายณัฏฐนนท์ ฉัตรจรัสกูล' },
  { value: 'ธีรภัทร', label: 'นายธีรภัทร ใบผ่อง' },
];

export const CREDIT_OPTIONS = [
  { value: 'all', label: 'ทุกประเภทเครดิต (เกรด A – C)' },
  { value: 'A', label: 'เกรด A: เครดิตดี ชำระตรงเวลา' },
  { value: '0', label: 'เงินสด (เครดิต 0 วัน)' },
  { value: '2', label: 'เครดิต 2 วัน' },
  { value: '10', label: 'เครดิต 10 วัน' },
  { value: '20', label: 'เครดิต 20–35 วัน' },
];

export const MONTHLY_CHART_DATA: ChartDatum[] = [
  { label: 'ม.ค.', sales: 21.6, out: 0.03 },
  { label: 'ก.พ.', sales: 24.09, out: 0.02 },
  { label: 'มี.ค.', sales: 28.11, out: 0.06 },
  { label: 'เม.ย.', sales: 27.37, out: 0.12 },
  { label: 'พ.ค.', sales: 27.78, out: 0.11 },
  { label: 'มิ.ย.', sales: 25.71, out: 0.1 },
  { label: 'ก.ค.', sales: 29.39, out: 0.15 },
  { label: 'ส.ค.', sales: 30.73, out: 0.1 },
  { label: 'ก.ย.', sales: 30.21, out: 0.26 },
  { label: 'ต.ค.', sales: 32.31, out: 0.3 },
  { label: 'พ.ย.', sales: 25.86, out: 3.53 },
];

export const YEARLY_CHART_DATA: ChartDatum[] = [
  { label: '2023', sales: 0.14, out: 0.04 },
  { label: '2024', sales: 0.1, out: 0.04 },
  { label: '2025', sales: 0.58, out: 0.18 },
  { label: '2026', sales: 303.16, out: 4.77 },
];

export const DAILY_CHART_DATA: ChartDatum[] = [
  { label: '18 พ.ย.', sales: 1.14, out: 0.09 },
  { label: '19 พ.ย.', sales: 1.02, out: 0.06 },
  { label: '20 พ.ย.', sales: 1.15, out: 0.08 },
  { label: '21 พ.ย.', sales: 1.2, out: 0.15 },
  { label: '22 พ.ย.', sales: 1.17, out: 0.27 },
  { label: '23 พ.ย.', sales: 0.11, out: 0.07 },
  { label: '24 พ.ย.', sales: 1.27, out: 0.57 },
  { label: '25 พ.ย.', sales: 1.09, out: 0.42 },
  { label: '26 พ.ย.', sales: 1.06, out: 0.63 },
];

export const ROUTE_ROWS: BreakdownRow[] = [
  { id: 'รามอินทรา', name: 'สายรถ รามอินทรา', sales: 56162015, out: 1097635 },
  { id: 'รามคำแหง', name: 'สายรถ รามคำแหง', sales: 38705922, out: 515902 },
  { id: 'เซลล์', name: 'สายรถ เซลล์', sales: 33386313, out: 913586 },
  { id: 'ธนบุรี', name: 'สายรถ ธนบุรี', sales: 28788067, out: 490044 },
  { id: 'รัชดา', name: 'สายรถ รัชดา', sales: 28421408, out: 594998 },
  { id: 'บางแค', name: 'สายรถ บางแค', sales: 23348585, out: 284893 },
];

export const SALES_ROWS: BreakdownRow[] = [
  { id: 'จันทร์จิรา', name: 'น.ส. จันทร์จิรา เอกปัชชา', sales: 43100642, out: 610044 },
  { id: 'อภิวัฒน์', name: 'นายอภิวัฒน์ จันทร์เที่ยง', sales: 38589969, out: 497855 },
  { id: 'ชยุติ', name: 'นายชยุติ สุทธิโมกข์', sales: 36624534, out: 1052516 },
  { id: 'ณัฏฐนนท์', name: 'นายณัฏฐนนท์ ฉัตรจรัสกูล', sales: 28593124, out: 361206 },
  { id: 'ธีรภัทร', name: 'นายธีรภัทร ใบผ่อง', sales: 9114033, out: 22128 },
];

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv-1',
    invNumber: 'INV-2026-11042',
    customerName: 'ร้านเจ๊พร ไก่สด รามอินทรา',
    taxId: '0105559120411',
    route: 'รามอินทรา',
    salesRep: 'จันทร์จิรา',
    creditDays: 20,
    grade: 'C',
    issueDate: '2026-10-25',
    dueDate: '2026-11-14',
    totalAmount: 642500,
    paidAmount: 150000,
    status: 'overdue',
    note: 'นัดชำระรอบวางบิลวันที่ 5 ธ.ค.',
  },
  {
    id: 'inv-2',
    invNumber: 'INV-2026-11089',
    customerName: 'หจก. มีนบุรี โภชนาการค้าส่ง',
    taxId: '0103554008192',
    route: 'รามอินทรา',
    salesRep: 'จันทร์จิรา',
    creditDays: 10,
    grade: 'C',
    issueDate: '2026-11-02',
    dueDate: '2026-11-12',
    totalAmount: 485200,
    paidAmount: 0,
    status: 'overdue',
    note: 'ติดตามทวงถามรอบที่ 2',
  },
  {
    id: 'inv-3',
    invNumber: 'INV-2026-11104',
    customerName: 'บริษัท ไทยฟาร์มมีท เซ็นเตอร์ จำกัด',
    taxId: '0105561088432',
    route: 'เซลล์',
    salesRep: 'ชยุติ',
    creditDays: 30,
    grade: 'C',
    issueDate: '2026-10-18',
    dueDate: '2026-11-17',
    totalAmount: 892400,
    paidAmount: 200000,
    status: 'overdue',
    note: 'รอเช็คเซ็นอนุมัติจากฝ่ายบัญชีลูกค้า',
  },
  {
    id: 'inv-4',
    invNumber: 'INV-2026-11118',
    customerName: 'ตลาดสี่มุมเมือง ค้าไก่สด (เจ๊แดง)',
    taxId: '0135558019440',
    route: 'ปทุมธานี',
    salesRep: 'อภิวัฒน์',
    creditDays: 10,
    grade: 'B',
    issueDate: '2026-11-22',
    dueDate: '2026-12-02',
    totalAmount: 318900,
    paidAmount: 0,
    status: 'due_soon',
    note: 'ครบกำหนดวันนี้ ส่งบิลแจ้งเตือนแล้ว',
  },
  {
    id: 'inv-5',
    invNumber: 'INV-2026-11125',
    customerName: 'บจก. สยามครัวนำโชค แคเทอริ่ง',
    taxId: '0105563042108',
    route: 'รัชดา',
    salesRep: 'ณัฏฐนนท์',
    creditDays: 20,
    grade: 'C',
    issueDate: '2026-10-28',
    dueDate: '2026-11-17',
    totalAmount: 534000,
    paidAmount: 100000,
    status: 'overdue',
    note: 'ทยอยโอนมัดจำแล้วบางส่วน',
  },
  {
    id: 'inv-6',
    invNumber: 'INV-2026-11139',
    customerName: 'ร้านเฮียตี๋ เป็ดไก่สด รามคำแหง',
    taxId: '3101800452910',
    route: 'รามคำแหง',
    salesRep: 'อภิวัฒน์',
    creditDays: 10,
    grade: 'C',
    issueDate: '2026-11-05',
    dueDate: '2026-11-15',
    totalAmount: 394800,
    paidAmount: 0,
    status: 'overdue',
  },
  {
    id: 'inv-7',
    invNumber: 'INV-2026-11147',
    customerName: 'ธนบุรี ฟู้ด ซัพพลาย 2020',
    taxId: '0105560099123',
    route: 'ธนบุรี',
    salesRep: 'ชยุติ',
    creditDays: 20,
    grade: 'C',
    issueDate: '2026-10-29',
    dueDate: '2026-11-18',
    totalAmount: 428600,
    paidAmount: 0,
    status: 'overdue',
  },
  {
    id: 'inv-8',
    invNumber: 'INV-2026-11156',
    customerName: 'บางแค โฮลเซลล์ ชิคเก้น',
    taxId: '0105562077185',
    route: 'บางแค',
    salesRep: 'ณัฏฐนนท์',
    creditDays: 10,
    grade: 'B',
    issueDate: '2026-11-24',
    dueDate: '2026-12-04',
    totalAmount: 245000,
    paidAmount: 0,
    status: 'due_soon',
  },
  {
    id: 'inv-9',
    invNumber: 'INV-2026-11163',
    customerName: 'ครัวคุณนาย บางบัวทอง',
    taxId: '0125561033941',
    route: 'บางบัวทอง',
    salesRep: 'ธีรภัทร',
    creditDays: 2,
    grade: 'B',
    issueDate: '2026-11-30',
    dueDate: '2026-12-02',
    totalAmount: 162400,
    paidAmount: 0,
    status: 'due_soon',
  },
  {
    id: 'inv-10',
    invNumber: 'INV-2026-11171',
    customerName: 'บจก. เอเชียฟู้ด โปรเซสซิ่ง',
    taxId: '0105557198821',
    route: 'เซลล์',
    salesRep: 'ชยุติ',
    creditDays: 35,
    grade: 'C',
    issueDate: '2026-10-15',
    dueDate: '2026-11-19',
    totalAmount: 765000,
    paidAmount: 150000,
    status: 'overdue',
  },
  {
    id: 'inv-11',
    invNumber: 'INV-2026-11184',
    customerName: 'หจก. เจริญพร ค้าสัตว์ปีก',
    taxId: '0103560012774',
    route: 'รามอินทรา',
    salesRep: 'จันทร์จิรา',
    creditDays: 10,
    grade: 'C',
    issueDate: '2026-11-08',
    dueDate: '2026-11-18',
    totalAmount: 368900,
    paidAmount: 0,
    status: 'overdue',
  },
  {
    id: 'inv-12',
    invNumber: 'INV-2026-11190',
    customerName: 'ร้านแม่ประนอม ไก่ตอน รัชดา',
    taxId: '3100902837112',
    route: 'รัชดา',
    salesRep: 'ณัฏฐนนท์',
    creditDays: 10,
    grade: 'C',
    issueDate: '2026-11-10',
    dueDate: '2026-11-20',
    totalAmount: 295400,
    paidAmount: 0,
    status: 'overdue',
  },
  {
    id: 'inv-13',
    invNumber: 'INV-2026-11198',
    customerName: 'โรงแรมแกรนด์ สุขุมวิท คิทเช่น',
    taxId: '0105555091283',
    route: 'เซลล์',
    salesRep: 'จันทร์จิรา',
    creditDays: 30,
    grade: 'A',
    issueDate: '2026-11-15',
    dueDate: '2026-12-15',
    totalAmount: 540000,
    paidAmount: 540000,
    status: 'paid',
    receiptNo: 'RC-2026-08914',
    lastPaymentDate: '2026-11-26',
    note: 'โอนชำระเต็มจำนวนตรงเวลา',
  },
  {
    id: 'inv-14',
    invNumber: 'INV-2026-11205',
    customerName: 'บจก. สยามเบเกอรี่ แอนด์ ฟู้ดส์',
    taxId: '0105558044219',
    route: 'รามคำแหง',
    salesRep: 'อภิวัฒน์',
    creditDays: 0,
    grade: 'A',
    issueDate: '2026-11-26',
    dueDate: '2026-11-26',
    totalAmount: 412800,
    paidAmount: 412800,
    status: 'paid',
    receiptNo: 'RC-2026-08922',
    lastPaymentDate: '2026-11-26',
    note: 'เงินสดหน้างาน',
  },
  {
    id: 'inv-15',
    invNumber: 'INV-2026-11212',
    customerName: 'ฟาร์มรุ่งเรือง ไก่สด ธนบุรี',
    taxId: '0103562081104',
    route: 'ธนบุรี',
    salesRep: 'ธีรภัทร',
    creditDays: 2,
    grade: 'B',
    issueDate: '2026-11-25',
    dueDate: '2026-11-27',
    totalAmount: 218000,
    paidAmount: 0,
    status: 'overdue',
  },
];

export const INITIAL_SNAPSHOTS: CloudSnapshot[] = [
  {
    id: 'snap-2026-v18',
    version: 'v2026.11.26-18',
    project: 'Total-Sales-2026',
    createdAt: '2026-11-26 18:00:12',
    createdBy: 'siamfeed.sales@gmail.com',
    totalSales: 304698878,
    totalPaid: 297927003,
    totalOutstanding: 5622180,
    invoiceCount: 934,
    note: 'ปิดยอดขายรายวันประจำวันที่ 26 พ.ย. 2026 อัตโนมัติ',
  },
  {
    id: 'snap-2026-v17',
    version: 'v2026.11.25-18',
    project: 'Total-Sales-2026',
    createdAt: '2026-11-25 18:00:05',
    createdBy: 'ระบบอัตโนมัติ (Auto Sync)',
    totalSales: 303640513,
    totalPaid: 296998410,
    totalOutstanding: 5518220,
    invoiceCount: 929,
    note: 'สำรองข้อมูลรายวัน 25 พ.ย. 2026',
  },
  {
    id: 'snap-2026-v16',
    version: 'v2026.10.31-23',
    project: 'Total-Sales-2026',
    createdAt: '2026-10-31 23:59:00',
    createdBy: 'siamfeed.sales@gmail.com',
    totalSales: 278835359,
    totalPaid: 274210000,
    totalOutstanding: 4625359,
    invoiceCount: 842,
    note: 'ปิดงบประจำเดือนตุลาคม 2026 (Archive ถาวร)',
  },
];

export const SALES_TEAM_CONTACTS: SalesContact[] = [
  {
    id: 'rep-1',
    key: 'จันทร์จิรา',
    name: 'น.ส. จันทร์จิรา เอกปัชชา',
    role: 'Senior Sales Executive (หัวหน้าทีมขายสายตะวันออก)',
    department: 'sales',
    routes: ['รามอินทรา', 'เซลล์'],
    phone: '081-492-6610',
    lineId: '@jj.siamfeed',
    email: 'chanchira.e@siamfeedfood.co.th',
    monthlyTarget: 45000000,
    actualSales: 43100642,
    outstanding: 610044,
    activeCustomers: 214,
  },
  {
    id: 'rep-2',
    key: 'อภิวัฒน์',
    name: 'นายอภิวัฒน์ จันทร์เที่ยง',
    role: 'Sales Executive (เขตมีนบุรี - รามคำแหง - ปทุมธานี)',
    department: 'sales',
    routes: ['รามคำแหง', 'ปทุมธานี'],
    phone: '089-773-4120',
    lineId: '@apiwat.sff',
    email: 'apiwat.j@siamfeedfood.co.th',
    monthlyTarget: 40000000,
    actualSales: 38589969,
    outstanding: 497855,
    activeCustomers: 189,
  },
  {
    id: 'rep-3',
    key: 'ชยุติ',
    name: 'นายชยุติ สุทธิโมกข์',
    role: 'Key Account & Hotel/HoReCa Sales',
    department: 'sales',
    routes: ['เซลล์', 'ธนบุรี'],
    phone: '086-315-9904',
    lineId: '@chayut.horeca',
    email: 'chayut.s@siamfeedfood.co.th',
    monthlyTarget: 38000000,
    actualSales: 36624534,
    outstanding: 1052516,
    activeCustomers: 162,
  },
  {
    id: 'rep-4',
    key: 'ณัฏฐนนท์',
    name: 'นายณัฏฐนนท์ ฉัตรจรัสกูล',
    role: 'Sales Executive (เขตรัชดา - บางแค)',
    department: 'sales',
    routes: ['รัชดา', 'บางแค'],
    phone: '082-904-1182',
    lineId: '@nattanon.sff',
    email: 'nattanon.c@siamfeedfood.co.th',
    monthlyTarget: 30000000,
    actualSales: 28593124,
    outstanding: 361206,
    activeCustomers: 154,
  },
  {
    id: 'rep-5',
    key: 'ธีรภัทร',
    name: 'นายธีรภัทร ใบผ่อง',
    role: 'Junior Sales & Route Support (นนทบุรี - บางบัวทอง)',
    department: 'sales',
    routes: ['บางบัวทอง', 'ธนบุรี'],
    phone: '095-612-8834',
    lineId: '@teerapat.sff',
    email: 'teerapat.b@siamfeedfood.co.th',
    monthlyTarget: 12000000,
    actualSales: 9114033,
    outstanding: 22128,
    activeCustomers: 87,
  },
  {
    id: 'mkt-1',
    key: 'การตลาด',
    name: 'ฝ่ายการตลาดและโปรโมชัน (ไก่นำโชค)',
    role: 'Marketing & Trade Promotion — บริษัท สยามฟีดแอนด์ฟู้ด จำกัด',
    department: 'marketing',
    routes: ['ทุกสายรถ'],
    phone: '02-517-8900 ต่อ 204',
    lineId: '@siamfeed.official',
    email: 'marketing@siamfeedfood.co.th',
    monthlyTarget: 0,
    actualSales: 0,
    outstanding: 0,
    activeCustomers: 934,
  },
  {
    id: 'crd-1',
    key: 'สินเชื่อ',
    name: 'ฝ่ายบัญชีลูกหนี้ & อนุมัติเครดิต (INV.)',
    role: 'Credit Control & Billing Verification',
    department: 'credit',
    routes: ['ทุกสายรถ'],
    phone: '02-517-8900 ต่อ 108',
    lineId: '@siamfeed.credit',
    email: 'ar-credit@siamfeedfood.co.th',
    monthlyTarget: 0,
    actualSales: 0,
    outstanding: 5622180,
    activeCustomers: 122,
  },
];
