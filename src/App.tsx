/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Copy,
  Database,
  Download,
  Edit3,
  FileSpreadsheet,
  Flame,
  Info,
  Link2,
  Lock,
  MapPin,
  MessageSquareWarning,
  Package,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  Wallet,
  XCircle,
  Zap,
  type LucideProps,
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Role = 'AGEN' | 'PANGKALAN' | 'WARGA';
type PangkalanTab = 'ANTREAN' | 'ORDER_AGEN' | 'REKAP' | 'PELANGGAN' | 'PENGATURAN';
type CustomerStatus = 'AKTIF' | 'DITANGGUHKAN';
type BookingStatus = 'MENUNGGU' | 'SELESAI' | 'HANGUS';
type POStatus = 'MENUNGGU_PERSETUJUAN' | 'DALAM_PENGIRIMAN' | 'SELESAI';
type ToastType = 'success' | 'error' | 'warning';

interface Pangkalan {
  id: string;
  name: string;
  owner: string;
  address: string;
  phone: string;
  stock3kg: number;
  maxCapacity3kg: number;
  stock12kg: number;
  het3kg: number;
  het12kg: number;
  isBookingOpen: boolean;
  pickupDeadline: string;
  lastUpdated: string;
}

interface ReceivingReport {
  receivedAt: string;
  leakingQty: number;
  missingQty: number;
  sellableQty: number;
  tags: string[];
  notes: string;
  resolvedByAgent: boolean;
}

interface POOrder {
  id: string;
  pangkalanId: string;
  pangkalanName: string;
  product: string;
  qty: number;
  totalPrice: number;
  status: POStatus;
  createdAt: string;
  driver: string;
  plate: string;
  receivingReport: ReceivingReport | null;
}

interface Booking {
  id: string;
  queueNumber: string;
  bookingCode: string;
  name: string;
  nik: string;
  phone: string;
  category: string;
  product: string;
  qty: number;
  price: number;
  status: BookingStatus;
  bookedAt: string;
  completedAt: string | null;
  notes: string;
}

interface Customer {
  id: string;
  name: string;
  nik: string;
  phone: string;
  address: string;
  category: string;
  status: CustomerStatus;
  totalPickedUp: number;
  lastPickup: string;
  lastNote: string;
  pangkalanReminder: string;
  statusMessageForCustomer: string;
}

interface ToastItem {
  id: number;
  title: string;
  message: string;
  type: ToastType;
}

const ICON_COMPONENTS: Record<string, React.ComponentType<LucideProps>> = {
  flame: Flame,
  download: Download,
  truck: Truck,
  store: Store,
  users: Users,
  sparkles: Sparkles,
  'refresh-cw': RefreshCw,
  settings: Settings,
  save: Save,
  package: Package,
  clock: Clock,
  'alert-triangle': AlertTriangle,
  'message-square-warning': MessageSquareWarning,
  'check-circle-2': CheckCircle2,
  check: Check,
  'x-circle': XCircle,
  'alert-circle': AlertCircle,
  'shield-check': ShieldCheck,
  'map-pin': MapPin,
  'user-plus': UserPlus,
  'share-2': Share2,
  wallet: Wallet,
  'trending-up': TrendingUp,
  'clipboard-check': ClipboardCheck,
  'file-spreadsheet': FileSpreadsheet,
  database: Database,
  search: Search,
  send: Send,
  plus: Plus,
  info: Info,
  'link-2': Link2,
  lock: Lock,
  'user-check': UserCheck,
  'user-x': UserX,
  'edit-3': Edit3,
  zap: Zap,
  copy: Copy,
  'arrow-right': ArrowRight,
  'qr-code': QrCode,
  'chevron-right': ChevronRight,
};

function LucideIcon({
  name,
  className = 'w-4 h-4',
  strokeWidth = 2,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICON_COMPONENTS[name];
  if (!Icon) return null;
  return (
    <span className="inline-flex items-center justify-center shrink-0">
      <Icon className={className} strokeWidth={strokeWidth} />
    </span>
  );
}

// --- DATA AWAL ---
const INITIAL_PANGKALAN_LIST: Pangkalan[] = [
  {
    id: 'PKL-001',
    name: 'Pangkalan Berkah Jaya',
    owner: 'H. Ahmad Subagja',
    address: 'Jl. Melati No. 14, Kel. Sukamaju, Kec. Cibinong',
    phone: '0812-8899-4411',
    stock3kg: 38,
    maxCapacity3kg: 120,
    stock12kg: 14,
    het3kg: 18000,
    het12kg: 195000,
    isBookingOpen: true,
    pickupDeadline: '16:00 WIB',
    lastUpdated: 'Baru saja',
  },
  {
    id: 'PKL-002',
    name: 'Pangkalan Sumber Rezeki',
    owner: 'Ibu Siti Aminah',
    address: 'Jl. Raya Bogor KM 42, Kel. Pabuaran',
    phone: '0813-7721-9012',
    stock3kg: 12,
    maxCapacity3kg: 100,
    stock12kg: 8,
    het3kg: 18000,
    het12kg: 195000,
    isBookingOpen: true,
    pickupDeadline: '15:30 WIB',
    lastUpdated: '10 menit lalu',
  },
  {
    id: 'PKL-003',
    name: 'Pangkalan Karya Mandiri',
    owner: 'Bpk. Dedi Kurniawan',
    address: 'Perum Griya Asri Blok C2 No. 5',
    phone: '0857-1120-8843',
    stock3kg: 0,
    maxCapacity3kg: 80,
    stock12kg: 5,
    het3kg: 18000,
    het12kg: 195000,
    isBookingOpen: false,
    pickupDeadline: '15:00 WIB',
    lastUpdated: '25 menit lalu',
  },
];

const INITIAL_PO_ORDERS: POOrder[] = [
  {
    id: 'PO-2026-089',
    pangkalanId: 'PKL-002',
    pangkalanName: 'Pangkalan Sumber Rezeki',
    product: 'LPG 3kg (Subsidi)',
    qty: 80,
    totalPrice: 1280000,
    status: 'MENUNGGU_PERSETUJUAN',
    createdAt: 'Hari ini, 07:15',
    driver: '',
    plate: '',
    receivingReport: null,
  },
  {
    id: 'PO-2026-088',
    pangkalanId: 'PKL-001',
    pangkalanName: 'Pangkalan Berkah Jaya',
    product: 'LPG 3kg (Subsidi)',
    qty: 60,
    totalPrice: 960000,
    status: 'DALAM_PENGIRIMAN',
    createdAt: 'Hari ini, 06:30',
    driver: 'Budi Santoso',
    plate: 'F 8492 WK',
    receivingReport: null,
  },
  {
    id: 'PO-2026-087',
    pangkalanId: 'PKL-003',
    pangkalanName: 'Pangkalan Karya Mandiri',
    product: 'LPG 3kg (Subsidi)',
    qty: 80,
    totalPrice: 1280000,
    status: 'SELESAI',
    createdAt: 'Kemarin, 14:20',
    driver: 'Asep Supriatna',
    plate: 'F 9102 AB',
    receivingReport: {
      receivedAt: 'Kemarin, 15:45',
      leakingQty: 2,
      missingQty: 0,
      sellableQty: 78,
      tags: ['Tabung Mendesis/Bocor', 'Karet Seal Rusak'],
      notes:
        'Ada 2 tabung mendesis halus di bagian valve saat diturunkan dari truk. Sudah dipisahkan di gudang, mohon diganti pada pengiriman berikutnya.',
      resolvedByAgent: false,
    },
  },
  {
    id: 'PO-2026-084',
    pangkalanId: 'PKL-001',
    pangkalanName: 'Pangkalan Berkah Jaya',
    product: 'LPG 3kg (Subsidi)',
    qty: 100,
    totalPrice: 1600000,
    status: 'SELESAI',
    createdAt: '30 Nov 2026, 09:00',
    driver: 'Joko Riyanto',
    plate: 'F 8115 CD',
    receivingReport: {
      receivedAt: '30 Nov 2026, 10:30',
      leakingQty: 1,
      missingQty: 1,
      sellableQty: 98,
      tags: ['Segel Plastik Lepas', 'Pengiriman Terlambat'],
      notes:
        '1 tabung segel plastiknya lepas & bocor, serta selisih kurang 1 tabung di bak truk. Mohon dicek ulang saat muat di gudang agen.',
      resolvedByAgent: true,
    },
  },
];

const RECEIVING_ISSUE_TAGS = [
  'Karet Seal Rusak',
  'Tabung Mendesis/Bocor',
  'Segel Plastik Lepas',
  'Pengiriman Terlambat',
  'Sopir Ramah & Tepat Waktu',
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'BK-001',
    queueNumber: 'A-01',
    bookingCode: 'GAS-8821',
    name: 'Ratna Sari Dewi',
    nik: '3201015408890002',
    phone: '081299384712',
    category: 'Rumah Tangga',
    product: 'LPG 3kg',
    qty: 1,
    price: 18000,
    status: 'SELESAI',
    bookedAt: '06:45',
    completedAt: '07:10',
    notes: 'Tabung melon hijau sudah kosong, ambil pagi.',
  },
  {
    id: 'BK-002',
    queueNumber: 'A-02',
    bookingCode: 'GAS-4190',
    name: 'Hendra Wijaya (Warung Soto)',
    nik: '3201011205820007',
    phone: '085611293844',
    category: 'Usaha Mikro',
    product: 'LPG 3kg',
    qty: 2,
    price: 36000,
    status: 'MENUNGGU',
    bookedAt: '07:02',
    completedAt: null,
    notes: 'Untuk persiapan jualan soto, datang sekitar jam 09.30.',
  },
  {
    id: 'BK-003',
    queueNumber: 'A-03',
    bookingCode: 'GAS-7354',
    name: 'Nuryati',
    nik: '3201016703750001',
    phone: '081388472219',
    category: 'Rumah Tangga',
    product: 'LPG 3kg',
    qty: 1,
    price: 18000,
    status: 'MENUNGGU',
    bookedAt: '07:18',
    completedAt: null,
    notes: '',
  },
  {
    id: 'BK-004',
    queueNumber: 'A-04',
    bookingCode: 'GAS-1928',
    name: 'Bambang Pamungkas',
    nik: '3201010511900004',
    phone: '087822319908',
    category: 'Rumah Tangga',
    product: 'LPG 3kg',
    qty: 1,
    price: 18000,
    status: 'HANGUS',
    bookedAt: '06:10',
    completedAt: null,
    notes: 'Titip ambilkan ke tetangga sebelah.',
  },
];

const PANGKALAN_REMINDER_PRESETS = [
  'Belum lunas (kurang bayar)',
  'Pinjam tabung kosong',
  'Titip ambil ke keluarga',
  'Prioritas lansia / bantu angkat',
];

const ARMADA_LIST = [
  { id: 'ARM-1', driver: 'Budi Santoso', plate: 'F 8492 WK', capacity: '200 Tabung' },
  { id: 'ARM-2', driver: 'Asep Supriatna', plate: 'F 9102 AB', capacity: '200 Tabung' },
  { id: 'ARM-3', driver: 'Joko Riyanto', plate: 'F 8115 CD', capacity: '150 Tabung' },
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CST-001',
    name: 'Ratna Sari Dewi',
    nik: '3201015408890002',
    phone: '081299384712',
    address: 'RT 02 / RW 05, Jl. Melati Dalam',
    category: 'Rumah Tangga',
    status: 'AKTIF',
    totalPickedUp: 14,
    lastPickup: 'Hari ini, 07:10',
    lastNote: 'Tabung melon hijau sudah kosong, ambil pagi.',
    pangkalanReminder: '',
    statusMessageForCustomer: '',
  },
  {
    id: 'CST-002',
    name: 'Hendra Wijaya (Warung Soto)',
    nik: '3201011205820007',
    phone: '085611293844',
    address: 'RT 01 / RW 05, Depan Balai Warga',
    category: 'Usaha Mikro',
    status: 'AKTIF',
    totalPickedUp: 32,
    lastPickup: '3 hari lalu',
    lastNote: 'Untuk persiapan jualan soto, datang sekitar jam 09.30.',
    pangkalanReminder: '',
    statusMessageForCustomer: '',
  },
  {
    id: 'CST-003',
    name: 'Mbah Sumiyati',
    nik: '3201014502540003',
    phone: '081388001122',
    address: 'RT 03 / RW 05, Gang Kenanga',
    category: 'Rumah Tangga',
    status: 'AKTIF',
    totalPickedUp: 19,
    lastPickup: '5 hari lalu',
    lastNote: 'Ada lansia di rumah, mohon dibantu angkat tabung.',
    pangkalanReminder: '',
    statusMessageForCustomer: '',
  },
  {
    id: 'CST-004',
    name: 'Nuryati',
    nik: '3201016703750001',
    phone: '081388472219',
    address: 'RT 02 / RW 05, No. 28',
    category: 'Rumah Tangga',
    status: 'AKTIF',
    totalPickedUp: 9,
    lastPickup: 'Minggu lalu',
    lastNote: '',
    pangkalanReminder: '',
    statusMessageForCustomer: '',
  },
  {
    id: 'CST-005',
    name: 'Rudi Hartono',
    nik: '3201010909880009',
    phone: '087855443322',
    address: 'RT 04 / RW 06, Perum Asri',
    category: 'Rumah Tangga',
    status: 'DITANGGUHKAN',
    totalPickedUp: 4,
    lastPickup: '2 minggu lalu',
    lastNote: '',
    pangkalanReminder: 'Belum melampirkan fotokopi KK terbaru',
    statusMessageForCustomer:
      'Akun Anda ditangguhkan sementara karena belum melampirkan fotokopi KK terbaru. Silakan bawa KTP & KK asli saat ke pangkalan.',
  },
];

const STATUS_CUSTOMER_MESSAGE_PRESETS: Record<CustomerStatus, string[]> = {
  AKTIF: [
    'Status akun Anda sudah AKTIF kembali. Silakan melakukan pemesanan tabung seperti biasa.',
    'Verifikasi data selesai, kuota subsidi Anda sudah dapat digunakan kembali.',
  ],
  DITANGGUHKAN: [
    'Akun ditangguhkan sementara karena belum melengkapi fotokopi KK / KTP terbaru.',
    'Mohon selesaikan pengembalian pinjaman tabung kosong terlebih dahulu di pangkalan.',
    'Melebihi batas kewajaran pengambilan mingguan, silakan konfirmasi langsung ke admin pangkalan.',
  ],
};

const formatRupiah = (num: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

const APP_STATE_STORAGE_KEY = 'sipgas_app_state_v1';

interface SavedAppState {
  agenStock3kg: number;
  agenWholesale3kg: number;
  agenWholesale12kg: number;
  pangkalanList: Pangkalan[];
  poOrders: POOrder[];
  bookings: Booking[];
  customers: Customer[];
}

function loadSavedAppState(): Partial<SavedAppState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(APP_STATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedAppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function getInitialWargaLinkState() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const isDedicated = params.get('portal') === 'warga';
    return {
      isDedicated,
    };
  }
  return {
    isDedicated: false,
  };
}

export default function App() {
  const initialWargaLink = useMemo(() => getInitialWargaLinkState(), []);
  const savedAppState = useMemo(() => loadSavedAppState(), []);
  const initialPangkalan =
    Array.isArray(savedAppState?.pangkalanList) && savedAppState.pangkalanList.length > 0
      ? savedAppState.pangkalanList[0]
      : INITIAL_PANGKALAN_LIST[0];

  const [activeRole, setActiveRole] = useState<Role>(
    initialWargaLink.isDedicated ? 'WARGA' : 'PANGKALAN'
  );
  const [isWargaDedicatedMode, setIsWargaDedicatedMode] = useState<boolean>(
    initialWargaLink.isDedicated
  );
  const [isAdminPreviewingWargaLink, setIsAdminPreviewingWargaLink] = useState<boolean>(false);
  const [copiedLinkOnly, setCopiedLinkOnly] = useState<boolean>(false);

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia('(display-mode: standalone)').matches || Boolean(nav.standalone)
    );
  });
  const isIOS = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsStandalone(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery.addEventListener('change', handleDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, []);

  // Global Shared State (with localStorage persistence)
  const [agenStock3kg, setAgenStock3kg] = useState(
    typeof savedAppState?.agenStock3kg === 'number' ? savedAppState.agenStock3kg : 1450
  );
  const [agenWholesale3kg, setAgenWholesale3kg] = useState(
    typeof savedAppState?.agenWholesale3kg === 'number' ? savedAppState.agenWholesale3kg : 16000
  );
  const [agenWholesale12kg, setAgenWholesale12kg] = useState(
    typeof savedAppState?.agenWholesale12kg === 'number' ? savedAppState.agenWholesale12kg : 175000
  );

  const [pangkalanList, setPangkalanList] = useState<Pangkalan[]>(
    Array.isArray(savedAppState?.pangkalanList) && savedAppState.pangkalanList.length > 0
      ? savedAppState.pangkalanList
      : INITIAL_PANGKALAN_LIST
  );
  const [poOrders, setPoOrders] = useState<POOrder[]>(
    Array.isArray(savedAppState?.poOrders) ? savedAppState.poOrders : INITIAL_PO_ORDERS
  );
  const [bookings, setBookings] = useState<Booking[]>(
    Array.isArray(savedAppState?.bookings) ? savedAppState.bookings : INITIAL_BOOKINGS
  );
  const [customers, setCustomers] = useState<Customer[]>(
    Array.isArray(savedAppState?.customers) ? savedAppState.customers : INITIAL_CUSTOMERS
  );

  useEffect(() => {
    try {
      const stateToSave: SavedAppState = {
        agenStock3kg,
        agenWholesale3kg,
        agenWholesale12kg,
        pangkalanList,
        poOrders,
        bookings,
        customers,
      };
      window.localStorage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }, [agenStock3kg, agenWholesale3kg, agenWholesale12kg, pangkalanList, poOrders, bookings, customers]);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const addToast = (title: string, message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const handleInstallChromeApp = async () => {
    if (!deferredPrompt) {
      addToast(
        'Cara Instal Aplikasi SIPGAS',
        isIOS
          ? 'Di HP iPhone/iPad: buka lewat Safari, ketuk ikon Bagikan (Share), lalu pilih "Tambah ke Layar Utama".'
          : 'Di PC: klik ikon Instal di bilah alamat Chrome/Edge. Di HP Android: ketuk menu titik tiga (⋮) lalu pilih "Instal aplikasi".'
      );
      return;
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsStandalone(true);
    }
    setDeferredPrompt(null);
  };

  // --- STATE PORTAL AGEN ---
  const [selectedPOForDispatch, setSelectedPOForDispatch] = useState<POOrder | null>(null);
  const [selectedArmada, setSelectedArmada] = useState(ARMADA_LIST[0].id);
  const [editAgenPrice3kg, setEditAgenPrice3kg] = useState(
    String(
      typeof savedAppState?.agenWholesale3kg === 'number' ? savedAppState.agenWholesale3kg : 16000
    )
  );
  const [editAgenPrice12kg, setEditAgenPrice12kg] = useState(
    String(
      typeof savedAppState?.agenWholesale12kg === 'number'
        ? savedAppState.agenWholesale12kg
        : 175000
    )
  );

  // --- STATE PORTAL PANGKALAN ---
  const activePangkalan = useMemo(
    () => pangkalanList.find((p) => p.id === 'PKL-001') ?? pangkalanList[0],
    [pangkalanList]
  );

  const [pangkalanTab, setPangkalanTab] = useState<PangkalanTab>('ANTREAN');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [copiedWA, setCopiedWA] = useState(false);

  // Pengaturan Profil & Harga Pangkalan
  const [settingsName, setSettingsName] = useState(initialPangkalan.name);
  const [settingsOwner, setSettingsOwner] = useState(initialPangkalan.owner);
  const [settingsPhone, setSettingsPhone] = useState(initialPangkalan.phone);
  const [settingsAddress, setSettingsAddress] = useState(initialPangkalan.address);
  const [settingsHet3kg, setSettingsHet3kg] = useState(String(initialPangkalan.het3kg));
  const [settingsHet12kg, setSettingsHet12kg] = useState(String(initialPangkalan.het12kg));
  const [settingsDeadline, setSettingsDeadline] = useState(initialPangkalan.pickupDeadline);

  // Database Pelanggan
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerCategoryFilter, setCustomerCategoryFilter] = useState('ALL');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [custFormName, setCustFormName] = useState('');
  const [custFormNik, setCustFormNik] = useState('');
  const [custFormPhone, setCustFormPhone] = useState('');
  const [custFormAddress, setCustFormAddress] = useState('');
  const [custFormCategory, setCustFormCategory] = useState('Rumah Tangga');
  const [custFormStatus, setCustFormStatus] = useState<CustomerStatus>('AKTIF');
  const [custFormNote, setCustFormNote] = useState('');
  const [custFormReminder, setCustFormReminder] = useState('');

  // Modal Catatan Pengingat Pangkalan
  const [reminderCustomer, setReminderCustomer] = useState<Customer | null>(null);
  const [reminderInput, setReminderInput] = useState('');

  // Modal Pop-Up Ubah Status Pelanggan + Catatan Pesan
  const [statusChangeModalData, setStatusChangeModalData] = useState<Customer | null>(null);
  const [nextCustomerStatus, setNextCustomerStatus] = useState<CustomerStatus>('AKTIF');
  const [customerStatusMessageInput, setCustomerStatusMessageInput] = useState('');

  // Modal Antrean Cepat
  const [quickBookCustomer, setQuickBookCustomer] = useState<Customer | null>(null);
  const [quickBookNote, setQuickBookNote] = useState('');

  // Form Order ke Agen
  const [poQty, setPoQty] = useState('60');
  const [poProduct, setPoProduct] = useState('LPG 3kg (Subsidi)');

  // Modal Konfirmasi Penerimaan Kiriman Agen
  const [selectedPOForConfirm, setSelectedPOForConfirm] = useState<POOrder | null>(null);
  const [confirmLeakingQty, setConfirmLeakingQty] = useState('0');
  const [confirmMissingQty, setConfirmMissingQty] = useState('0');
  const [confirmTags, setConfirmTags] = useState<string[]>([]);
  const [confirmNotes, setConfirmNotes] = useState('');

  // Form Penjualan Offline / Lansia
  const [offlineName, setOfflineName] = useState('');
  const [offlineNik, setOfflineNik] = useState('');
  const [offlineCategory, setOfflineCategory] = useState('Rumah Tangga (Lansia/Offline)');

  // --- STATE PORTAL WARGA ---
  const [wargaNik, setWargaNik] = useState('');
  const [wargaQty, setWargaQty] = useState(1);
  const [wargaNotes, setWargaNotes] = useState('');
  const [wargaError, setWargaError] = useState('');
  const [autoFilledCustomer, setAutoFilledCustomer] = useState<Customer | null>(null);
  const [generatedTicket, setGeneratedTicket] = useState<Booking | null>(null);

  // ============================================================================
  // HANDLERS: PORTAL AGEN
  // ============================================================================
  const handleSaveAgenPricing = (e: React.FormEvent) => {
    e.preventDefault();
    const p3 = parseInt(editAgenPrice3kg, 10);
    const p12 = parseInt(editAgenPrice12kg, 10);
    if (!p3 || p3 < 1000 || !p12 || p12 < 10000) {
      addToast('Harga Tidak Valid', 'Masukkan nominal harga tebus yang sesuai.', 'error');
      return;
    }
    setAgenWholesale3kg(p3);
    setAgenWholesale12kg(p12);
    addToast(
      'Harga Tebus Agen Diperbarui!',
      `Harga tebus baru: LPG 3kg ${formatRupiah(p3)} & 12kg ${formatRupiah(p12)} langsung berlaku untuk PO Pangkalan.`
    );
  };

  const handleApproveAndDispatch = () => {
    if (!selectedPOForDispatch) return;
    const armada = ARMADA_LIST.find((a) => a.id === selectedArmada) ?? ARMADA_LIST[0];

    if (selectedPOForDispatch.product.includes('3kg') && agenStock3kg < selectedPOForDispatch.qty) {
      addToast('Stok Agen Tidak Cukup', 'Stok gudang agen tidak mencukupi untuk PO ini.', 'error');
      return;
    }

    if (selectedPOForDispatch.product.includes('3kg')) {
      setAgenStock3kg((prev) => prev - selectedPOForDispatch.qty);
    }

    setPoOrders((prev) =>
      prev.map((po) =>
        po.id === selectedPOForDispatch.id
          ? {
              ...po,
              status: 'DALAM_PENGIRIMAN',
              driver: armada.driver,
              plate: armada.plate,
            }
          : po
      )
    );

    addToast(
      'Pengiriman Dijadwalkan!',
      `${selectedPOForDispatch.id} dikirim ke ${selectedPOForDispatch.pangkalanName} (${armada.driver} - ${armada.plate}).`
    );
    setSelectedPOForDispatch(null);
  };

  // ============================================================================
  // HANDLERS: PORTAL PANGKALAN
  // ============================================================================
  const togglePortalBooking = () => {
    setPangkalanList((prev) =>
      prev.map((p) => {
        if (p.id === 'PKL-001') {
          const nextState = !p.isBookingOpen;
          addToast(
            nextState ? 'Portal Booking Warga DIBUKA' : 'Portal Booking Warga DITUTUP',
            nextState
              ? 'Warga kini dapat mengambil nomor antrean dari link.'
              : 'Pemesanan online dihentikan sementara.',
            nextState ? 'success' : 'warning'
          );
          return { ...p, isBookingOpen: nextState };
        }
        return p;
      })
    );
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = parseInt(poQty, 10);
    if (!qtyNum || qtyNum < 10) {
      addToast('Jumlah Minimal Order', 'Minimal order ke agen adalah 10 tabung.', 'error');
      return;
    }

    const unitWholesale = poProduct.includes('3kg') ? agenWholesale3kg : agenWholesale12kg;
    const newPO: POOrder = {
      id: `PO-2026-0${Math.floor(90 + Math.random() * 9)}`,
      pangkalanId: 'PKL-001',
      pangkalanName: activePangkalan.name,
      product: poProduct,
      qty: qtyNum,
      totalPrice: qtyNum * unitWholesale,
      status: 'MENUNGGU_PERSETUJUAN',
      createdAt: 'Baru saja',
      driver: '',
      plate: '',
      receivingReport: null,
    };

    setPoOrders((prev) => [newPO, ...prev]);
    addToast(
      'Order (PO) Terkirim ke Agen!',
      `Permintaan ${qtyNum} tabung ${poProduct} (${formatRupiah(
        qtyNum * unitWholesale
      )}) masuk ke Portal Agen.`
    );
  };

  const handleSavePangkalanSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const het3 = parseInt(settingsHet3kg, 10);
    const het12 = parseInt(settingsHet12kg, 10);

    if (!settingsName.trim() || !settingsAddress.trim() || !settingsOwner.trim()) {
      addToast(
        'Data Profil Belum Lengkap',
        'Nama pangkalan, pemilik, dan alamat wajib diisi.',
        'error'
      );
      return;
    }
    if (!het3 || het3 < 1000 || !het12 || het12 < 10000) {
      addToast('Harga HET Tidak Valid', 'Masukkan nominal harga jual eceran yang valid.', 'error');
      return;
    }

    const updatedName = settingsName.trim();

    setPangkalanList((prev) =>
      prev.map((p) =>
        p.id === 'PKL-001'
          ? {
              ...p,
              name: updatedName,
              owner: settingsOwner.trim(),
              phone: settingsPhone.trim(),
              address: settingsAddress.trim(),
              het3kg: het3,
              het12kg: het12,
              pickupDeadline: settingsDeadline.trim() || p.pickupDeadline,
              lastUpdated: 'Baru saja',
            }
          : p
      )
    );

    setPoOrders((prev) =>
      prev.map((po) =>
        po.pangkalanId === 'PKL-001' ? { ...po, pangkalanName: updatedName } : po
      )
    );

    addToast(
      'Profil & Harga Pangkalan Tersimpan!',
      `Nama "${updatedName}" & HET ${formatRupiah(het3)} telah disinkronkan ke Portal Warga, WA, & Agen.`
    );
  };

  // --- HANDLERS DATABASE PELANGGAN ---
  const openAddCustomerModal = () => {
    setEditingCustomerId(null);
    setCustFormName('');
    setCustFormNik('');
    setCustFormPhone('');
    setCustFormAddress('');
    setCustFormCategory('Rumah Tangga');
    setCustFormStatus('AKTIF');
    setCustFormNote('');
    setCustFormReminder('');
    setShowCustomerModal(true);
  };

  const openEditCustomerModal = (cust: Customer) => {
    setEditingCustomerId(cust.id);
    setCustFormName(cust.name);
    setCustFormNik(cust.nik);
    setCustFormPhone(cust.phone === '-' ? '' : cust.phone);
    setCustFormAddress(cust.address || '');
    setCustFormCategory(cust.category);
    setCustFormStatus(cust.status);
    setCustFormNote(cust.lastNote || '');
    setCustFormReminder(cust.pangkalanReminder || '');
    setShowCustomerModal(true);
  };

  const openCustomerReminderModal = (cust: Customer) => {
    setReminderCustomer(cust);
    setReminderInput(cust.pangkalanReminder || '');
  };

  const handleAppendReminderPreset = (preset: string) => {
    setReminderInput((prev) => {
      if (!prev.trim()) return preset;
      if (prev.toLowerCase().includes(preset.toLowerCase())) return prev;
      return `${prev.trim()} • ${preset}`;
    });
  };

  const handleSaveCustomerReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderCustomer) return;
    const cleanReminder = reminderInput.trim();

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === reminderCustomer.id ? { ...c, pangkalanReminder: cleanReminder } : c
      )
    );

    addToast(
      cleanReminder ? 'Catatan Pengingat Disimpan!' : 'Catatan Pengingat Dihapus',
      cleanReminder
        ? `Pengingat untuk ${reminderCustomer.name}: "${cleanReminder}".`
        : `Catatan pengingat pangkalan untuk ${reminderCustomer.name} telah dikosongkan.`
    );
    setReminderCustomer(null);
    setReminderInput('');
  };

  const openStatusChangeModal = (cust: Customer, targetStatus: CustomerStatus | null = null) => {
    const desiredStatus: CustomerStatus =
      targetStatus || (cust.status === 'AKTIF' ? 'DITANGGUHKAN' : 'AKTIF');
    setStatusChangeModalData(cust);
    setNextCustomerStatus(desiredStatus);
    setCustomerStatusMessageInput(
      cust.status === desiredStatus ? cust.statusMessageForCustomer || '' : ''
    );
  };

  const handleConfirmCustomerStatusChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusChangeModalData) return;

    const cleanMsg = customerStatusMessageInput.trim();
    const targetCust = statusChangeModalData;

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === targetCust.id
          ? {
              ...c,
              status: nextCustomerStatus,
              statusMessageForCustomer: cleanMsg,
            }
          : c
      )
    );

    if (autoFilledCustomer && autoFilledCustomer.id === targetCust.id) {
      setAutoFilledCustomer((prev) =>
        prev
          ? {
              ...prev,
              status: nextCustomerStatus,
              statusMessageForCustomer: cleanMsg,
            }
          : null
      );
    }

    addToast(
      `Status Pelanggan: ${nextCustomerStatus}`,
      cleanMsg
        ? `Status ${targetCust.name} diperbarui & pesan pemberitahuan dikirim ke Portal Warga.`
        : `Status ${targetCust.name} berhasil diubah menjadi ${nextCustomerStatus}.`,
      nextCustomerStatus === 'AKTIF' ? 'success' : 'warning'
    );

    setStatusChangeModalData(null);
    setCustomerStatusMessageInput('');
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custFormName.trim() || custFormNik.length !== 16) {
      addToast(
        'Data Pelanggan Tidak Valid',
        'Nama lengkap wajib diisi dan NIK KTP harus tepat 16 digit.',
        'error'
      );
      return;
    }

    const duplicateNik = customers.some(
      (c) => c.nik === custFormNik && c.id !== editingCustomerId
    );
    if (duplicateNik) {
      addToast(
        'NIK Sudah Terdaftar',
        'NIK tersebut sudah ada di database pelanggan. Silakan gunakan tombol Edit pada data terkait.',
        'error'
      );
      return;
    }

    const previousCustomer = editingCustomerId
      ? customers.find((c) => c.id === editingCustomerId) ?? null
      : null;

    if (editingCustomerId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editingCustomerId
            ? {
                ...c,
                name: custFormName.trim(),
                nik: custFormNik,
                phone: custFormPhone.trim() || '-',
                address: custFormAddress.trim() || '-',
                category: custFormCategory,
                status: custFormStatus,
                lastNote: custFormNote.trim(),
                pangkalanReminder: custFormReminder.trim(),
              }
            : c
        )
      );
      addToast(
        'Data Pelanggan Diperbarui!',
        `Perubahan data atas nama ${custFormName.trim()} telah tersimpan.`
      );
    } else {
      const newCustomer: Customer = {
        id: `CST-${String(customers.length + 1).padStart(3, '0')}`,
        name: custFormName.trim(),
        nik: custFormNik,
        phone: custFormPhone.trim() || '-',
        address: custFormAddress.trim() || '-',
        category: custFormCategory,
        status: custFormStatus,
        totalPickedUp: 0,
        lastPickup: 'Belum pernah',
        lastNote: custFormNote.trim(),
        pangkalanReminder: custFormReminder.trim(),
        statusMessageForCustomer: '',
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      addToast(
        'Pelanggan Baru Ditambahkan!',
        `${newCustomer.name} berhasil disimpan ke database pelanggan pangkalan.`
      );
    }

    setShowCustomerModal(false);

    if (previousCustomer && previousCustomer.status !== custFormStatus) {
      openStatusChangeModal(
        {
          ...previousCustomer,
          name: custFormName.trim(),
          nik: custFormNik,
          status: previousCustomer.status,
        },
        custFormStatus
      );
    }
  };

  const openQuickBookModal = (cust: Customer) => {
    if (cust.status === 'DITANGGUHKAN') {
      addToast(
        'Status Pelanggan Ditangguhkan',
        'Ubah status pelanggan menjadi AKTIF terlebih dahulu sebelum membuatkan antrean.',
        'error'
      );
      return;
    }
    if (activePangkalan.stock3kg < 1) {
      addToast('Stok Habis', 'Sisa stok LPG 3kg saat ini 0 tabung.', 'error');
      return;
    }

    const alreadyActive = bookings.some(
      (b) => b.nik === cust.nik && (b.status === 'MENUNGGU' || b.status === 'SELESAI')
    );
    if (alreadyActive) {
      addToast(
        'Sudah Terdaftar Hari Ini',
        `${cust.name} sudah memiliki antrean aktif atau sudah mengambil kuota hari ini.`,
        'warning'
      );
      return;
    }

    setQuickBookCustomer(cust);
    setQuickBookNote(cust.lastNote || '');
  };

  const handleConfirmQuickBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickBookCustomer) return;

    const cust = quickBookCustomer;
    const cleanNote = quickBookNote.trim();
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const nextNum = bookings.length + 1;
    const queueNumber = `A-${String(nextNum).padStart(2, '0')}`;
    const bookingCode = `GAS-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTicket: Booking = {
      id: `BK-${Date.now()}`,
      queueNumber,
      bookingCode,
      name: cust.name,
      nik: cust.nik,
      phone: cust.phone,
      category: `${cust.category} (Dibantu Admin)`,
      product: 'LPG 3kg',
      qty: 1,
      price: activePangkalan.het3kg,
      status: 'MENUNGGU',
      bookedAt: timeStr,
      completedAt: null,
      notes: cleanNote,
    };

    setBookings((prev) => [newTicket, ...prev]);
    setPangkalanList((prev) =>
      prev.map((p) =>
        p.id === 'PKL-001'
          ? { ...p, stock3kg: p.stock3kg - 1, lastUpdated: 'Baru saja' }
          : p
      )
    );

    if (cleanNote) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === cust.id ? { ...c, lastNote: cleanNote } : c))
      );
    }

    setQuickBookCustomer(null);
    setQuickBookNote('');
    setPangkalanTab('ANTREAN');
    addToast(
      'Antrean Pelanggan Dibuat!',
      `Tiket ${queueNumber} (${bookingCode}) untuk ${cust.name} berhasil masuk daftar antrean.`
    );
  };

  const openConfirmReceiveModal = (po: POOrder) => {
    setSelectedPOForConfirm(po);
    setConfirmLeakingQty('0');
    setConfirmMissingQty('0');
    setConfirmTags([]);
    setConfirmNotes('');
  };

  const toggleConfirmTag = (tag: string) => {
    setConfirmTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitConfirmReceive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPOForConfirm) return;

    const leaking = Math.max(0, parseInt(confirmLeakingQty, 10) || 0);
    const missing = Math.max(0, parseInt(confirmMissingQty, 10) || 0);
    const totalDefect = leaking + missing;

    if (totalDefect > selectedPOForConfirm.qty) {
      addToast(
        'Jumlah Tidak Valid',
        'Total tabung bocor dan kurang tidak boleh melebihi jumlah dikirim.',
        'error'
      );
      return;
    }

    const sellableQty = selectedPOForConfirm.qty - totalDefect;
    const now = new Date();
    const timeStr = `Hari ini, ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const report: ReceivingReport = {
      receivedAt: timeStr,
      leakingQty: leaking,
      missingQty: missing,
      sellableQty,
      tags: confirmTags,
      notes: confirmNotes.trim(),
      resolvedByAgent: totalDefect === 0 && !confirmNotes.trim(),
    };

    setPoOrders((prev) =>
      prev.map((po) =>
        po.id === selectedPOForConfirm.id
          ? { ...po, status: 'SELESAI', receivingReport: report }
          : po
      )
    );

    setPangkalanList((prev) =>
      prev.map((p) => {
        if (p.id === selectedPOForConfirm.pangkalanId) {
          const added3kg = selectedPOForConfirm.product.includes('3kg') ? sellableQty : 0;
          const added12kg = selectedPOForConfirm.product.includes('12kg') ? sellableQty : 0;
          return {
            ...p,
            stock3kg: p.stock3kg + added3kg,
            stock12kg: p.stock12kg + added12kg,
            lastUpdated: 'Baru saja',
          };
        }
        return p;
      })
    );

    addToast(
      totalDefect > 0
        ? 'Penerimaan Dikonfirmasi + Laporan Terkirim!'
        : 'Stok Pangkalan Bertambah!',
      totalDefect > 0
        ? `+${sellableQty} tabung layak jual masuk stok. Catatan ${totalDefect} tabung bermasalah dikirim ke Agen.`
        : `+${sellableQty} tabung (${selectedPOForConfirm.product}) telah ditambahkan ke stok siap jual.`,
      totalDefect > 0 ? 'warning' : 'success'
    );

    setSelectedPOForConfirm(null);
  };

  const handleResolveEvaluation = (poId: string) => {
    setPoOrders((prev) =>
      prev.map((po) =>
        po.id === poId && po.receivingReport
          ? {
              ...po,
              receivingReport: { ...po.receivingReport, resolvedByAgent: true },
            }
          : po
      )
    );
    addToast(
      'Evaluasi Ditindaklanjuti!',
      `Laporan kendala pada ${poId} telah ditandai selesai / siap diganti.`
    );
  };

  const handleCompleteBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'SELESAI', completedAt: timeStr } : b
      )
    );

    setCustomers((prev) =>
      prev.map((c) =>
        c.nik === target.nik
          ? {
              ...c,
              totalPickedUp: c.totalPickedUp + target.qty,
              lastPickup: `Hari ini, ${timeStr}`,
            }
          : c
      )
    );

    addToast(
      'Tabung Diserahkan & Tercatat!',
      `Transaksi ${target.bookingCode} (${target.name}) masuk ke rekap penjualan.`
    );
  };

  const handleExpireBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'HANGUS' } : b))
    );

    setPangkalanList((prev) =>
      prev.map((p) =>
        p.id === 'PKL-001'
          ? { ...p, stock3kg: p.stock3kg + target.qty, lastUpdated: 'Baru saja' }
          : p
      )
    );

    addToast(
      'Booking Dihanguskan',
      `Kuota ${target.qty} tabung dari ${target.bookingCode} dikembalikan ke stok publik.`,
      'warning'
    );
  };

  const handleOfflineSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (activePangkalan.stock3kg < 1) {
      addToast('Stok Habis', 'Sisa stok LPG 3kg saat ini 0 tabung.', 'error');
      return;
    }
    if (!offlineName.trim() || offlineNik.length !== 16) {
      addToast('Data Belum Lengkap', 'Pastikan nama terisi dan NIK berjumlah 16 digit.', 'error');
      return;
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const nextNum = bookings.length + 1;

    const newSale: Booking = {
      id: `BK-00${nextNum}`,
      queueNumber: `OFF-${String(nextNum).padStart(2, '0')}`,
      bookingCode: `OFF-${Math.floor(1000 + Math.random() * 9000)}`,
      name: offlineName.trim(),
      nik: offlineNik,
      phone: '-',
      category: offlineCategory,
      product: 'LPG 3kg',
      qty: 1,
      price: activePangkalan.het3kg,
      status: 'SELESAI',
      bookedAt: timeStr,
      completedAt: timeStr,
      notes: '',
    };

    setBookings((prev) => [newSale, ...prev]);
    setPangkalanList((prev) =>
      prev.map((p) =>
        p.id === 'PKL-001'
          ? { ...p, stock3kg: p.stock3kg - 1, lastUpdated: 'Baru saja' }
          : p
      )
    );

    setCustomers((prev) => {
      const exists = prev.some((c) => c.nik === offlineNik);
      if (exists) {
        return prev.map((c) =>
          c.nik === offlineNik
            ? {
                ...c,
                name: offlineName.trim(),
                totalPickedUp: c.totalPickedUp + 1,
                lastPickup: `Hari ini, ${timeStr}`,
              }
            : c
        );
      }
      return [
        {
          id: `CST-${String(prev.length + 1).padStart(3, '0')}`,
          name: offlineName.trim(),
          nik: offlineNik,
          phone: '-',
          address: '-',
          category: offlineCategory.includes('Usaha') ? 'Usaha Mikro' : 'Rumah Tangga',
          status: 'AKTIF',
          totalPickedUp: 1,
          lastPickup: `Hari ini, ${timeStr}`,
          lastNote: '',
          pangkalanReminder: '',
          statusMessageForCustomer: '',
        },
        ...prev,
      ];
    });

    setOfflineName('');
    setOfflineNik('');
    setShowOfflineModal(false);
    addToast(
      'Penjualan Offline Tercatat!',
      `1 Tabung LPG 3kg diserahkan kepada ${newSale.name}. Stok & database pelanggan diperbarui.`
    );
  };

  // ============================================================================
  // HANDLERS: PORTAL WARGA
  // ============================================================================
  const handleWargaNikChange = (rawNik: string) => {
    const cleanNik = rawNik.replace(/\D/g, '');
    setWargaNik(cleanNik);
    setWargaError('');

    if (cleanNik.length === 16) {
      const matched = customers.find((c) => c.nik === cleanNik);
      if (matched) {
        setAutoFilledCustomer(matched);
        if (matched.lastNote) setWargaNotes(matched.lastNote);
        setWargaQty(1);
        addToast(
          'NIK Terdaftar di Pangkalan!',
          `Selamat datang, ${matched.name}. Data Anda terverifikasi.`
        );
      } else {
        setAutoFilledCustomer(null);
        setWargaError(
          'NIK Anda belum terdaftar di database pelanggan pangkalan ini. Hanya warga terdaftar yang dapat mengambil antrean.'
        );
      }
    } else {
      setAutoFilledCustomer(null);
    }
  };

  const handleCheckRegisteredNik = () => {
    if (wargaNik.length !== 16) {
      setWargaError('Masukkan 16 digit NIK KTP terlebih dahulu untuk memverifikasi data Anda.');
      return;
    }
    const matched = customers.find((c) => c.nik === wargaNik);
    if (matched) {
      setAutoFilledCustomer(matched);
      if (matched.lastNote) setWargaNotes(matched.lastNote);
      setWargaQty(1);
      setWargaError('');
      addToast(
        'NIK Terdaftar di Pangkalan!',
        `Data atas nama ${matched.name} berhasil diverifikasi.`
      );
    } else {
      setAutoFilledCustomer(null);
      setWargaError(
        'NIK Anda belum terdaftar di database pelanggan pangkalan ini. Silakan hubungi admin pangkalan untuk pendaftaran.'
      );
    }
  };

  const handleWargaBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setWargaError('');

    if (!activePangkalan.isBookingOpen) {
      setWargaError('Maaf, portal pemesanan sedang ditutup oleh pihak pangkalan.');
      return;
    }
    if (!/^\d{16}$/.test(wargaNik)) {
      setWargaError('NIK KTP wajib berisi 16 digit angka.');
      return;
    }

    const existingCustomer = customers.find((c) => c.nik === wargaNik);
    if (!existingCustomer) {
      setWargaError(
        'NIK Anda tidak terdaftar dalam daftar pelanggan pangkalan ini. Hanya warga terdaftar yang berhak mengambil antrean.'
      );
      return;
    }

    if (existingCustomer.status === 'DITANGGUHKAN') {
      const pangkalanNote = existingCustomer.statusMessageForCustomer
        ? ` Pesan Pangkalan: "${existingCustomer.statusMessageForCustomer}"`
        : ' Silakan hubungi admin pangkalan untuk verifikasi.';
      setWargaError(
        `Maaf, NIK Anda (${existingCustomer.name}) saat ini berstatus DITANGGUHKAN di pangkalan ini.${pangkalanNote}`
      );
      return;
    }

    if (activePangkalan.stock3kg < wargaQty) {
      setWargaError('Maaf, sisa stok tabung tidak mencukupi jumlah pesanan Anda.');
      return;
    }

    const alreadyBooked = bookings.some(
      (b) => b.nik === wargaNik && (b.status === 'MENUNGGU' || b.status === 'SELESAI')
    );
    if (alreadyBooked) {
      setWargaError(
        'NIK ini sudah terdaftar dalam antrean atau sudah mengambil kuota hari ini (Maks. 1x pemesanan/hari).'
      );
      return;
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const nextQueueIndex = bookings.length + 1;
    const queueNumber = `A-${String(nextQueueIndex).padStart(2, '0')}`;
    const bookingCode = `GAS-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanNote = wargaNotes.trim();

    const newTicket: Booking = {
      id: `BK-${Date.now()}`,
      queueNumber,
      bookingCode,
      name: existingCustomer.name,
      nik: existingCustomer.nik,
      phone: existingCustomer.phone || '-',
      category: existingCustomer.category,
      product: 'LPG 3kg',
      qty: wargaQty,
      price: wargaQty * activePangkalan.het3kg,
      status: 'MENUNGGU',
      bookedAt: timeStr,
      completedAt: null,
      notes: cleanNote,
    };

    setBookings((prev) => [newTicket, ...prev]);
    setPangkalanList((prev) =>
      prev.map((p) =>
        p.id === 'PKL-001'
          ? { ...p, stock3kg: p.stock3kg - wargaQty, lastUpdated: 'Baru saja' }
          : p
      )
    );

    if (cleanNote) {
      setCustomers((prev) =>
        prev.map((c) => (c.nik === wargaNik ? { ...c, lastNote: cleanNote } : c))
      );
    }

    setGeneratedTicket(newTicket);
    addToast(
      'Booking Berhasil!',
      `Nomor Antrean ${queueNumber} (${bookingCode}) atas nama ${existingCustomer.name} berhasil dikunci.`
    );
  };

  // ============================================================================
  // COMPUTED METRICS
  // ============================================================================
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const q = customerSearch.toLowerCase();
      const matchText =
        c.name.toLowerCase().includes(q) ||
        c.nik.includes(q) ||
        (c.address && c.address.toLowerCase().includes(q)) ||
        (c.phone && c.phone.includes(q));
      const matchCat =
        customerCategoryFilter === 'ALL' || c.category === customerCategoryFilter;
      return matchText && matchCat;
    });
  }, [customers, customerSearch, customerCategoryFilter]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.bookingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.nik.includes(searchQuery);
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  const completedSales = useMemo(
    () => bookings.filter((b) => b.status === 'SELESAI'),
    [bookings]
  );

  const totalRevenueToday = useMemo(
    () => completedSales.reduce((acc, curr) => acc + curr.price, 0),
    [completedSales]
  );

  const totalTubesSoldToday = useMemo(
    () => completedSales.reduce((acc, curr) => acc + curr.qty, 0),
    [completedSales]
  );

  const evaluationReports = useMemo(() => {
    return poOrders.filter(
      (po) =>
        po.status === 'SELESAI' &&
        po.receivingReport &&
        (po.receivingReport.leakingQty > 0 ||
          po.receivingReport.missingQty > 0 ||
          po.receivingReport.notes.length > 0 ||
          po.receivingReport.tags.length > 0)
    );
  }, [poOrders]);

  const totalReportedDefectTubes = useMemo(() => {
    return evaluationReports.reduce((acc, po) => {
      if (!po.receivingReport || po.receivingReport.resolvedByAgent) return acc;
      return acc + po.receivingReport.leakingQty + po.receivingReport.missingQty;
    }, 0);
  }, [evaluationReports]);

  const wargaPortalUrl = useMemo(() => {
    if (typeof window !== 'undefined' && window.location.href.startsWith('http')) {
      const url = new URL(window.location.href);
      url.search = '?portal=warga';
      url.hash = '';
      return url.toString();
    }
    return 'https://sipgas.id/?portal=warga';
  }, []);

  const copyTextToClipboard = (text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  };

  const handleCopyWargaLinkOnly = () => {
    copyTextToClipboard(wargaPortalUrl);
    setCopiedLinkOnly(true);
    addToast(
      'Link Portal Warga Disalin!',
      'Bagikan link ini kepada warga agar dapat langsung membuka halaman pemesanan.'
    );
    setTimeout(() => setCopiedLinkOnly(false), 3000);
  };

  const handleOpenWargaLinkPreview = () => {
    setShowShareModal(false);
    setIsWargaDedicatedMode(true);
    setIsAdminPreviewingWargaLink(true);
    setActiveRole('WARGA');
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const url = new URL(window.location.href);
      url.search = '?portal=warga';
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleExitWargaLinkPreview = () => {
    setIsWargaDedicatedMode(false);
    setIsAdminPreviewingWargaLink(false);
    setActiveRole('PANGKALAN');
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const url = new URL(window.location.href);
      url.search = '';
      window.history.replaceState({}, '', url.toString());
    }
  };

  const waShareMessage = `🟢 *INFO STOK GAS LPG 3 KG* 🟢
*${activePangkalan.name}*
📍 ${activePangkalan.address}

✅ *Sisa Kuota Tersedia:* ${activePangkalan.stock3kg} Tabung
💰 *Harga Resmi (HET):* ${formatRupiah(activePangkalan.het3kg)} / tabung
⏰ *Batas Pengambilan:* Hari ini s/d pukul ${activePangkalan.pickupDeadline}

Agar tertib & tidak antre berdesakan, warga dapat langsung mengambil nomor antrean melalui link pemesanan berikut sebelum datang ke pangkalan:
👉 ${wargaPortalUrl}

_Syarat pengambilan: Membawa KTP asli sesuai NIK yang didaftarkan & tabung kosong._`;

  const handleCopyWAMessage = () => {
    copyTextToClipboard(waShareMessage);
    setCopiedWA(true);
    addToast('Pesan WA Disalin!', 'Siap ditempel (Paste) ke Grup WhatsApp Warga.');
    setTimeout(() => setCopiedWA(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 pb-16 selection:bg-teal-100 selection:text-teal-900">
      {/* TOAST NOTIFICATIONS */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-lg border transition-all duration-300 bg-white ${
              toast.type === 'error'
                ? 'border-rose-200'
                : toast.type === 'warning'
                  ? 'border-amber-200'
                  : 'border-slate-200/90'
            }`}
          >
            <div
              className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                toast.type === 'error'
                  ? 'bg-rose-50 text-rose-600'
                  : toast.type === 'warning'
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-teal-50 text-teal-600'
              }`}
            >
              {toast.type === 'error' ? (
                <LucideIcon name="x-circle" className="w-5 h-5" />
              ) : toast.type === 'warning' ? (
                <LucideIcon name="alert-circle" className="w-5 h-5" />
              ) : (
                <LucideIcon name="check-circle-2" className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 text-sm">
              <p className="font-semibold text-slate-900">{toast.title}</p>
              <p className="text-slate-600 mt-0.5 leading-snug">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* TOP NAVIGATION & ROLE SWITCHER */}
      <header className="sticky top-0 z-40 bg-[#0B1320] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-teal-500/15 border border-teal-400/30 text-teal-300 p-2 rounded-xl">
                  <LucideIcon name="flame" className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-lg tracking-tight text-white">
                      SIPGAS
                    </span>
                    <span className="text-slate-500 text-xs">·</span>
                    <span className="text-[11px] font-medium text-teal-300/90 tracking-wide">
                      {isWargaDedicatedMode ? 'Portal Resmi Warga' : 'Distribusi & Antrean LPG'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {isWargaDedicatedMode
                      ? `Pemesanan & Antrean Resmi — ${activePangkalan.name}`
                      : 'Sistem Terintegrasi Agen, Pangkalan & Warga'}
                  </p>
                </div>
              </div>

              {!isWargaDedicatedMode && !isStandalone && (
                <button
                  type="button"
                  onClick={handleInstallChromeApp}
                  className="md:hidden inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LucideIcon name="download" className="w-3.5 h-3.5" />
                  <span>Instal</span>
                </button>
              )}
            </div>

            {!isWargaDedicatedMode ? (
              <>
                {/* 3-Portal Switcher */}
                <div className="flex items-center bg-white/[0.06] p-1 rounded-xl border border-white/10 overflow-x-auto">
                  <button
                    onClick={() => setActiveRole('AGEN')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 flex-1 sm:flex-initial justify-center ${
                      activeRole === 'AGEN'
                        ? 'bg-teal-500 text-white shadow-xs font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <LucideIcon name="truck" className="w-4 h-4 shrink-0" />
                    <span>1. Portal Agen</span>
                  </button>

                  <button
                    onClick={() => setActiveRole('PANGKALAN')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 flex-1 sm:flex-initial justify-center ${
                      activeRole === 'PANGKALAN'
                        ? 'bg-teal-500 text-white shadow-xs font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <LucideIcon name="store" className="w-4 h-4 shrink-0" />
                    <span>2. Portal Pangkalan</span>
                  </button>

                  <button
                    onClick={() => setActiveRole('WARGA')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 flex-1 sm:flex-initial justify-center ${
                      activeRole === 'WARGA'
                        ? 'bg-teal-500 text-white shadow-xs font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <LucideIcon name="users" className="w-4 h-4 shrink-0" />
                    <span>3. Portal Warga</span>
                  </button>
                </div>

                {!isStandalone && (
                  <button
                    type="button"
                    onClick={handleInstallChromeApp}
                    className="hidden md:inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <LucideIcon name="download" className="w-4 h-4" />
                    <span>Instal Aplikasi</span>
                  </button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-white/[0.06] border border-white/10 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl whitespace-nowrap">
                  <LucideIcon name="shield-check" className="w-4 h-4 text-teal-400" />
                  <span>Akses Link Resmi Warga</span>
                </span>
                {isAdminPreviewingWargaLink && (
                  <button
                    type="button"
                    onClick={handleExitWargaLinkPreview}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Kembali ke Admin</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Context Banner */}
        <div className="bg-[#111B2E] border-t border-white/[0.08] px-4 py-2 text-xs text-slate-300">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" />
              {activeRole === 'AGEN' &&
                'Mode Admin PT. Gasindo Utama (Agen Resmi Pertamina) — Kelola harga tebus, PO pangkalan, & armada.'}
              {activeRole === 'PANGKALAN' &&
                `Mode Admin ${activePangkalan.name} — Kelola stok, harga HET, database warga, & link khusus warga.`}
              {activeRole === 'WARGA' &&
                (isWargaDedicatedMode
                  ? `Portal Booking Resmi Warga — ${activePangkalan.name}.`
                  : `Portal Booking & Antrean Warga — ${activePangkalan.name}.`)}
            </span>
            <span className="font-mono tabular-nums text-amber-300/95 font-medium">
              Stok {activePangkalan.name}: {activePangkalan.stock3kg} Tbg · HET{' '}
              {formatRupiah(activePangkalan.het3kg)}
            </span>
          </div>
        </div>
      </header>

      {/* ========================================================================
          PORTAL 1: AGEN LPG
      ======================================================================== */}
      {activeRole === 'AGEN' && (
        <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                Dashboard Agen LPG
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                PT. Gasindo Utama · Wilayah Distribusi Kabupaten Bogor
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs bg-white text-slate-700 border border-slate-200/80 px-3.5 py-2 rounded-xl font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] w-fit">
              <LucideIcon name="refresh-cw" className="w-3.5 h-3.5 text-teal-600" />
              <span>Sinkronisasi Real-Time · 3 Pangkalan</span>
            </div>
          </div>

          {/* PANEL PENGATURAN HARGA TEBUS AGEN */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-teal-50 border border-teal-100 text-teal-700 rounded-xl shrink-0">
                  <LucideIcon name="settings" className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-slate-900 text-base">
                    Pengaturan Harga Tebus Resmi (Agen ke Pangkalan)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Perubahan harga tebus langsung berlaku pada kalkulasi estimasi tagihan saat
                    Pangkalan membuat PO baru.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveAgenPricing} className="flex flex-wrap items-end gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Harga Tebus LPG 3kg (Rp)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="100"
                    value={editAgenPrice3kg}
                    onChange={(e) => setEditAgenPrice3kg(e.target.value)}
                    className="w-40 px-3 py-2 text-sm font-semibold tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Harga Tebus 12kg (Rp)
                  </label>
                  <input
                    type="number"
                    min="10000"
                    step="500"
                    value={editAgenPrice12kg}
                    onChange={(e) => setEditAgenPrice12kg(e.target.value)}
                    className="w-40 px-3 py-2 text-sm font-semibold tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
                >
                  <LucideIcon name="save" className="w-4 h-4" />
                  <span>Simpan Harga Tebus</span>
                </button>
              </form>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Stok Gudang Agen (3kg)
                </span>
                <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                  <LucideIcon name="package" className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                {agenStock3kg.toLocaleString('id-ID')}{' '}
                <span className="text-sm font-normal text-slate-500">Tabung</span>
              </p>
              <p className="text-xs text-teal-700 font-medium mt-1.5">
                Siap didistribusikan ke pangkalan binaan
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  PO Pangkalan Masuk
                </span>
                <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                  <LucideIcon name="clock" className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                {poOrders.filter((p) => p.status === 'MENUNGGU_PERSETUJUAN').length}{' '}
                <span className="text-sm font-normal text-slate-500">Pesanan Baru</span>
              </p>
              <p className="text-xs text-amber-700 font-medium mt-1.5">
                Menunggu verifikasi &amp; penjadwalan truk
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Armada Aktif Mengirim
                </span>
                <div className="p-2 bg-sky-50 text-sky-700 rounded-xl">
                  <LucideIcon name="truck" className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                {poOrders.filter((p) => p.status === 'DALAM_PENGIRIMAN').length}{' '}
                <span className="text-sm font-normal text-slate-500">Truk di Jalan</span>
              </p>
              <p className="text-xs text-sky-700 font-medium mt-1.5">
                Dari total {ARMADA_LIST.length} armada operasional
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tabung Bocor / Selisih
                </span>
                <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                  <LucideIcon name="alert-triangle" className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-rose-600 mt-3 tabular-nums">
                {totalReportedDefectTubes}{' '}
                <span className="text-sm font-normal text-slate-500">Tabung</span>
              </p>
              <p className="text-xs text-rose-600 font-medium mt-1.5">
                Belum ditindaklanjuti / penggantian
              </p>
            </div>
          </div>

          {/* PANEL CATATAN EVALUASI */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="p-5 bg-amber-50/50 border-b border-amber-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl shrink-0">
                  <LucideIcon name="message-square-warning" className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-slate-900 text-base">
                    Catatan Evaluasi &amp; Laporan Tabung Bermasalah
                  </h2>
                  <p className="text-xs text-slate-600">
                    Pengingat komplain tabung bocor, selisih pengiriman, &amp; evaluasi kinerja
                    armada
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold bg-white border border-amber-200 text-amber-900 px-3 py-1.5 rounded-lg w-fit tabular-nums">
                {evaluationReports.filter((r) => !r.receivingReport?.resolvedByAgent).length} Perlu
                Tindak Lanjut
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {evaluationReports.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Belum ada catatan kendala penerimaan dari pangkalan.
                </div>
              ) : (
                evaluationReports.map((po) => {
                  const rep = po.receivingReport;
                  if (!rep) return null;
                  return (
                    <div
                      key={`eval-${po.id}`}
                      className={`p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 transition-colors ${
                        rep.resolvedByAgent ? 'bg-slate-50/60 opacity-75' : 'bg-white'
                      }`}
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-xs bg-[#0B1320] text-white px-2.5 py-0.5 rounded-md">
                            {po.id}
                          </span>
                          <span className="font-semibold text-sm text-slate-900">
                            {po.pangkalanName}
                          </span>
                          <span className="text-xs text-slate-400">· {rep.receivedAt}</span>
                          {rep.leakingQty > 0 && (
                            <span className="text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-md tabular-nums">
                              {rep.leakingQty} Tabung Bocor/Rusak
                            </span>
                          )}
                          {rep.missingQty > 0 && (
                            <span className="text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-md tabular-nums">
                              {rep.missingQty} Tabung Kurang/Selisih
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500">
                          Armada Pengirim: <strong className="text-slate-700">{po.driver}</strong> (
                          {po.plate}) · Layak Jual Masuk Stok:{' '}
                          <strong className="text-slate-700 tabular-nums">{rep.sellableQty}</strong>{' '}
                          dari {po.qty} Tabung
                        </p>

                        {rep.tags && rep.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {rep.tags.map((tag) => (
                              <span
                                key={tag}
                                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-md border ${
                                  tag.includes('Ramah')
                                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {rep.notes && (
                          <div className="bg-slate-50/80 border border-slate-200/80 p-3 rounded-xl text-xs sm:text-sm text-slate-700 italic">
                            "{rep.notes}"
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-end shrink-0">
                        {rep.resolvedByAgent ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-3.5 py-2 rounded-xl">
                            <LucideIcon name="check-circle-2" className="w-4 h-4" />
                            Sudah Ditindaklanjuti
                          </span>
                        ) : (
                          <button
                            onClick={() => handleResolveEvaluation(po.id)}
                            className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
                          >
                            <LucideIcon name="check" className="w-4 h-4" />
                            <span>Tandai Sudah Ditindaklanjuti</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* PO Masuk & Monitoring Stok Pangkalan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-semibold text-slate-900 text-lg">
                    Pesanan Masuk dari Pangkalan (PO)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Setujui pesanan dan pilih armada pengiriman
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {poOrders.map((po) => (
                  <div key={po.id} className="p-5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-xs text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-200">
                            {po.id}
                          </span>
                          <span className="text-xs text-slate-400">{po.createdAt}</span>
                        </div>
                        <h3 className="font-semibold text-slate-900 mt-1.5">{po.pangkalanName}</h3>
                        <p className="text-sm text-slate-600 tabular-nums">
                          Order: <span className="font-semibold">{po.qty} Tabung</span> ·{' '}
                          {po.product} ({formatRupiah(po.totalPrice)})
                        </p>
                      </div>

                      <div>
                        {po.status === 'MENUNGGU_PERSETUJUAN' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg">
                            <LucideIcon name="clock" className="w-3.5 h-3.5" /> Menunggu
                            Persetujuan
                          </span>
                        )}
                        {po.status === 'DALAM_PENGIRIMAN' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-1 rounded-lg">
                            <LucideIcon name="truck" className="w-3.5 h-3.5" /> Dalam Pengiriman
                          </span>
                        )}
                        {po.status === 'SELESAI' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-1 rounded-lg">
                            <LucideIcon name="check-circle-2" className="w-3.5 h-3.5" /> Diterima
                            Pangkalan
                          </span>
                        )}
                      </div>
                    </div>

                    {po.driver && (
                      <div className="mt-3 text-xs bg-slate-50 border border-slate-200/80 text-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
                        <LucideIcon name="truck" className="w-4 h-4 text-slate-500" />
                        <span>
                          Armada: <strong>{po.driver}</strong> ({po.plate})
                        </span>
                      </div>
                    )}

                    {po.status === 'MENUNGGU_PERSETUJUAN' && (
                      <div className="mt-4 flex justify-end">
                        <button
                          onClick={() => setSelectedPOForDispatch(po)}
                          className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
                        >
                          <LucideIcon name="truck" className="w-4 h-4" />
                          Setujui &amp; Jadwalkan Kirim
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Monitoring Stok Pangkalan */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="p-5 border-b border-slate-100">
                <h2 className="font-display font-semibold text-slate-900 text-lg">
                  Monitoring Stok Pangkalan
                </h2>
                <p className="text-xs text-slate-500">
                  Pantau ketersediaan tabung untuk mencegah kekosongan wilayah
                </p>
              </div>

              <div className="p-5 space-y-3.5">
                {pangkalanList.map((pkl) => {
                  const pct = Math.min(100, Math.round((pkl.stock3kg / pkl.maxCapacity3kg) * 100));
                  const isLow = pkl.stock3kg <= 15;
                  return (
                    <div
                      key={pkl.id}
                      className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-slate-900 text-sm">{pkl.name}</h3>
                            {pkl.id === 'PKL-001' && (
                              <span className="text-[10px] bg-teal-50 text-teal-800 border border-teal-200 font-semibold px-1.5 py-0.5 rounded">
                                Aktif
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{pkl.address}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg tabular-nums shrink-0 ${
                            pkl.stock3kg === 0
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : isLow
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-teal-50 text-teal-800 border border-teal-200'
                          }`}
                        >
                          {pkl.stock3kg} / {pkl.maxCapacity3kg}
                        </span>
                      </div>

                      <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pkl.stock3kg === 0
                              ? 'bg-rose-500'
                              : isLow
                                ? 'bg-amber-500'
                                : 'bg-teal-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Update: {pkl.lastUpdated}</span>
                        <span>
                          Portal Warga:{' '}
                          <strong
                            className={pkl.isBookingOpen ? 'text-teal-700' : 'text-slate-400'}
                          >
                            {pkl.isBookingOpen ? 'BUKA' : 'TUTUP'}
                          </strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Modal Pilih Armada */}
          {selectedPOForDispatch && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg text-slate-900">
                    Jadwalkan Pengiriman
                  </h3>
                  <button
                    onClick={() => setSelectedPOForDispatch(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-teal-50/70 border border-teal-200 p-3.5 rounded-xl text-sm space-y-1">
                  <p className="font-semibold text-teal-950">
                    {selectedPOForDispatch.pangkalanName}
                  </p>
                  <p className="text-teal-800 tabular-nums">
                    {selectedPOForDispatch.id} · {selectedPOForDispatch.qty} Tabung (
                    {selectedPOForDispatch.product})
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Pilih Sopir &amp; Armada Truk
                  </label>
                  <div className="space-y-2">
                    {ARMADA_LIST.map((arm) => (
                      <label
                        key={arm.id}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                          selectedArmada === arm.id
                            ? 'border-teal-600 bg-teal-50/60'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="armada"
                            checked={selectedArmada === arm.id}
                            onChange={() => setSelectedArmada(arm.id)}
                            className="text-teal-600 focus:ring-teal-500"
                          />
                          <div>
                            <p className="font-semibold text-sm text-slate-900">{arm.driver}</p>
                            <p className="text-xs text-slate-500">
                              Plat: {arm.plate} · Kapasitas {arm.capacity}
                            </p>
                          </div>
                        </div>
                        <LucideIcon name="truck" className="w-4 h-4 text-teal-600" />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setSelectedPOForDispatch(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleApproveAndDispatch}
                    className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                  >
                    Kirim Sekarang
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ========================================================================
          PORTAL 2: PANGKALAN
      ======================================================================== */}
      {activeRole === 'PANGKALAN' && (
        <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
          {/* Top Profile & Quick Action Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="bg-teal-50 text-teal-800 border border-teal-200 font-mono font-semibold px-2 py-0.5 rounded-md">
                  {activePangkalan.id}
                </span>
                <span className="text-slate-500">· Pemilik: {activePangkalan.owner}</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-1.5 tracking-tight">
                {activePangkalan.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                <LucideIcon name="map-pin" className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                {activePangkalan.address}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowOfflineModal(true)}
                className="inline-flex items-center gap-2 bg-[#0B1320] hover:bg-slate-800 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <LucideIcon name="user-plus" className="w-4 h-4 text-teal-400" />
                <span>Input Offline / Lansia</span>
              </button>

              <button
                onClick={() => setShowShareModal(true)}
                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
              >
                <LucideIcon name="share-2" className="w-4 h-4" />
                <span>Bagikan Link ke Grup WA</span>
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Sisa Stok LPG 3kg
                </span>
                <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                  <LucideIcon name="flame" className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {activePangkalan.stock3kg}
                </span>
                <span className="text-sm text-slate-500 font-medium">Tabung</span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                Non-Subsidi 12kg: <strong className="text-slate-700">{activePangkalan.stock12kg} Tabung</strong>
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Harga Resmi (HET)
                </span>
                <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                  <LucideIcon name="wallet" className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                {formatRupiah(activePangkalan.het3kg)}
              </p>
              <p className="text-xs text-teal-700 font-medium mt-1.5">
                Sesuai SK Gubernur (LPG 3kg)
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Portal Booking Warga
                </span>
                <button
                  onClick={togglePortalBooking}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                    activePangkalan.isBookingOpen
                      ? 'bg-teal-600 text-white hover:bg-teal-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {activePangkalan.isBookingOpen ? 'Ubah: Tutup' : 'Ubah: Buka'}
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    activePangkalan.isBookingOpen ? 'bg-teal-500' : 'bg-rose-500'
                  }`}
                />
                <span className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  {activePangkalan.isBookingOpen ? 'DIBUKA' : 'DITUTUP'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Batas ambil s/d {activePangkalan.pickupDeadline}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Omzet Penjualan Hari Ini
                </span>
                <div className="p-2 bg-sky-50 text-sky-700 rounded-xl">
                  <LucideIcon name="trending-up" className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                {formatRupiah(totalRevenueToday)}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                <strong className="text-slate-700">{totalTubesSoldToday} Tabung</strong> diserahkan ke warga
              </p>
            </div>
          </div>

          {/* Banner Notifikasi Kiriman Agen yang Tiba */}
          {poOrders
            .filter((po) => po.pangkalanId === 'PKL-001' && po.status === 'DALAM_PENGIRIMAN')
            .map((incoming) => (
              <div
                key={incoming.id}
                className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-amber-100 text-amber-800 rounded-xl shrink-0">
                    <LucideIcon name="truck" className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                      Kiriman dari Agen Sedang Menuju Pangkalan
                    </span>
                    <h3 className="font-display font-semibold text-slate-900 text-base mt-0.5 tabular-nums">
                      {incoming.id} — {incoming.qty} Tabung {incoming.product}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Sopir: <strong>{incoming.driver}</strong> ({incoming.plate}). Klik konfirmasi
                      jika truk sudah bongkar muat.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => openConfirmReceiveModal(incoming)}
                  className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm px-5 py-3 rounded-xl shrink-0 transition-colors"
                >
                  <LucideIcon name="clipboard-check" className="w-5 h-5" />
                  <span>Konfirmasi Terima Barang</span>
                </button>
              </div>
            ))}

          {/* Navigation Tabs Pangkalan */}
          <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
            <button
              onClick={() => setPangkalanTab('ANTREAN')}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                pangkalanTab === 'ANTREAN'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LucideIcon name="users" className="w-4 h-4" />
              <span>Antrean &amp; Booking Warga</span>
              <span className="bg-teal-50 text-teal-800 border border-teal-200 text-xs px-2 py-0.5 rounded-md tabular-nums">
                {bookings.filter((b) => b.status === 'MENUNGGU').length}
              </span>
            </button>

            <button
              onClick={() => setPangkalanTab('ORDER_AGEN')}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                pangkalanTab === 'ORDER_AGEN'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LucideIcon name="truck" className="w-4 h-4" />
              <span>Order Tabung ke Agen</span>
            </button>

            <button
              onClick={() => setPangkalanTab('REKAP')}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                pangkalanTab === 'REKAP'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LucideIcon name="file-spreadsheet" className="w-4 h-4" />
              <span>Rekap Penjualan Harian</span>
            </button>

            <button
              onClick={() => setPangkalanTab('PELANGGAN')}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                pangkalanTab === 'PELANGGAN'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LucideIcon name="database" className="w-4 h-4" />
              <span>Database Pelanggan</span>
              <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-md tabular-nums">
                {customers.length}
              </span>
            </button>

            <button
              onClick={() => setPangkalanTab('PENGATURAN')}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                pangkalanTab === 'PENGATURAN'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LucideIcon name="settings" className="w-4 h-4" />
              <span>Pengaturan Pangkalan &amp; Harga</span>
            </button>
          </div>

          {/* TAB 1: DAFTAR ANTREAN & BOOKING WARGA */}
          {pangkalanTab === 'ANTREAN' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                  <LucideIcon
                    name="search"
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari Kode Booking (GAS-xxxx), Nama, atau NIK..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { id: 'ALL', label: 'Semua' },
                    { id: 'MENUNGGU', label: 'Menunggu' },
                    { id: 'SELESAI', label: 'Selesai' },
                    { id: 'HANGUS', label: 'Hangus' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setStatusFilter(st.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                        statusFilter === st.id
                          ? 'bg-[#0B1320] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredBookings.length === 0 ? (
                  <div className="p-10 text-center text-slate-500 text-sm">
                    Tidak ada data antrean yang sesuai dengan pencarian Anda.
                  </div>
                ) : (
                  filteredBookings.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-14 h-14 rounded-2xl bg-[#0B1320] text-teal-300 flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] uppercase font-medium text-slate-400">
                            No.
                          </span>
                          <span className="font-display text-base font-bold leading-tight tabular-nums">
                            {item.queueNumber}
                          </span>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-semibold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                              {item.bookingCode}
                            </span>
                            <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                              {item.category}
                            </span>
                            <span className="text-xs text-slate-400 tabular-nums">
                              · Pesan pukul {item.bookedAt}
                            </span>
                          </div>

                          <h3 className="font-semibold text-slate-900 text-base mt-1">
                            {item.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            NIK: <span className="font-mono">{item.nik}</span> · Kuota:{' '}
                            <strong className="text-slate-700">{item.qty} Tabung</strong> (
                            {formatRupiah(item.price)})
                          </p>
                          {item.notes && (
                            <div className="mt-2 inline-flex items-start gap-1.5 bg-amber-50/80 border border-amber-200 text-amber-900 text-xs px-3 py-1.5 rounded-xl max-w-xl">
                              <LucideIcon
                                name="message-square-warning"
                                className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5"
                              />
                              <span>
                                <strong>Catatan Pelanggan:</strong> "{item.notes}"
                              </span>
                            </div>
                          )}
                          {(() => {
                            const matchedCust = customers.find((c) => c.nik === item.nik);
                            if (!matchedCust?.pangkalanReminder) return null;
                            return (
                              <div className="mt-1.5 inline-flex items-start gap-1.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs px-3 py-1.5 rounded-xl max-w-xl">
                                <LucideIcon
                                  name="alert-triangle"
                                  className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5"
                                />
                                <span>
                                  <strong>Pengingat Pangkalan:</strong> "
                                  {matchedCust.pangkalanReminder}"
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        {item.status === 'MENUNGGU' && (
                          <>
                            <button
                              onClick={() => handleExpireBooking(item.id)}
                              className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-medium transition-colors"
                            >
                              Hanguskan
                            </button>
                            <button
                              onClick={() => handleCompleteBooking(item.id)}
                              className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
                            >
                              <LucideIcon name="check" className="w-4 h-4" />
                              <span>Validasi &amp; Serahkan Tabung</span>
                            </button>
                          </>
                        )}

                        {item.status === 'SELESAI' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-3 py-1.5 rounded-xl tabular-nums">
                            <LucideIcon name="check-circle-2" className="w-4 h-4" />
                            Selesai ({item.completedAt})
                          </span>
                        )}

                        {item.status === 'HANGUS' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl">
                            <LucideIcon name="x-circle" className="w-4 h-4" />
                            Hangus (Stok Dikembalikan)
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ORDER TABUNG KE AGEN */}
          {pangkalanTab === 'ORDER_AGEN' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-fit">
                <h2 className="font-display font-semibold text-lg text-slate-900">
                  Buat Pesanan Baru ke Agen (PO)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pesanan akan langsung masuk ke dashboard PT. Gasindo Utama
                </p>

                <form onSubmit={handleCreatePO} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Jenis Tabung LPG
                    </label>
                    <select
                      value={poProduct}
                      onChange={(e) => setPoProduct(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 bg-white"
                    >
                      <option value="LPG 3kg (Subsidi)">
                        LPG 3kg (Subsidi) — Harga Tebus {formatRupiah(agenWholesale3kg)}
                      </option>
                      <option value="Bright Gas 12kg (Non-Subsidi)">
                        Bright Gas 12kg (Non-Subsidi) — Harga Tebus{' '}
                        {formatRupiah(agenWholesale12kg)}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Jumlah Tabung Dipesan
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="200"
                      step="10"
                      value={poQty}
                      onChange={(e) => setPoQty(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                    <div className="flex gap-2 mt-2">
                      {[40, 60, 80, 100].map((preset) => (
                        <button
                          type="button"
                          key={preset}
                          onClick={() => setPoQty(String(preset))}
                          className="text-xs bg-slate-100 hover:bg-teal-50 hover:text-teal-800 px-2.5 py-1 rounded-lg font-medium transition-colors tabular-nums"
                        >
                          {preset} Tbg
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">
                      Estimasi Total Tebus Agen:
                    </span>
                    <span className="font-display font-bold text-base text-teal-700 tabular-nums">
                      {formatRupiah(
                        (parseInt(poQty, 10) || 0) *
                          (poProduct.includes('3kg') ? agenWholesale3kg : agenWholesale12kg)
                      )}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm py-3 rounded-xl transition-colors"
                  >
                    <LucideIcon name="send" className="w-4 h-4" />
                    <span>Kirim Order ke Agen</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h2 className="font-display font-semibold text-lg text-slate-900">
                    Riwayat &amp; Status Pengiriman Agen
                  </h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {poOrders
                    .filter((p) => p.pangkalanId === 'PKL-001')
                    .map((po) => (
                      <div key={po.id} className="p-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold text-sm text-slate-900">
                                {po.id}
                              </span>
                              <span className="text-xs text-slate-400">· {po.createdAt}</span>
                            </div>
                            <p className="text-sm text-slate-700 mt-1 tabular-nums">
                              <strong>{po.qty} Tabung</strong> — {po.product}
                            </p>
                            {po.driver && (
                              <p className="text-xs text-slate-500 mt-0.5">
                                Armada: {po.driver} ({po.plate})
                              </p>
                            )}
                          </div>

                          <div>
                            {po.status === 'MENUNGGU_PERSETUJUAN' && (
                              <span className="text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-xl">
                                Menunggu Konfirmasi Agen
                              </span>
                            )}
                            {po.status === 'DALAM_PENGIRIMAN' && (
                              <button
                                onClick={() => openConfirmReceiveModal(po)}
                                className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors"
                              >
                                <LucideIcon name="clipboard-check" className="w-4 h-4" />
                                <span>Konfirmasi Terima Barang</span>
                              </button>
                            )}
                            {po.status === 'SELESAI' && (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200 px-3 py-1.5 rounded-xl tabular-nums">
                                <LucideIcon name="check-circle-2" className="w-3.5 h-3.5" />
                                Selesai ({po.receivingReport?.sellableQty ?? po.qty} Layak Jual)
                              </span>
                            )}
                          </div>
                        </div>

                        {po.receivingReport &&
                          (po.receivingReport.leakingQty > 0 ||
                            po.receivingReport.missingQty > 0 ||
                            po.receivingReport.notes ||
                            po.receivingReport.tags?.length > 0) && (
                            <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 text-xs space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-amber-900">
                                  Laporan Penerimaan ({po.receivingReport.receivedAt}):
                                </span>
                                <span
                                  className={`font-semibold px-2 py-0.5 rounded ${
                                    po.receivingReport.resolvedByAgent
                                      ? 'bg-teal-100 text-teal-800'
                                      : 'bg-amber-200/80 text-amber-900'
                                  }`}
                                >
                                  {po.receivingReport.resolvedByAgent
                                    ? 'Sudah Ditindaklanjuti Agen'
                                    : 'Menunggu Tindak Lanjut Agen'}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-3 text-slate-700 tabular-nums">
                                <span>
                                  Layak Jual: <strong>{po.receivingReport.sellableQty}</strong>
                                </span>
                                {po.receivingReport.leakingQty > 0 && (
                                  <span className="text-rose-700 font-semibold">
                                    Bocor/Rusak: {po.receivingReport.leakingQty} Tabung
                                  </span>
                                )}
                                {po.receivingReport.missingQty > 0 && (
                                  <span className="text-amber-800 font-semibold">
                                    Kurang/Selisih: {po.receivingReport.missingQty} Tabung
                                  </span>
                                )}
                              </div>
                              {po.receivingReport.tags?.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {po.receivingReport.tags.map((t) => (
                                    <span
                                      key={t}
                                      className="bg-white border border-amber-200 text-slate-700 px-2 py-0.5 rounded text-[11px]"
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {po.receivingReport.notes && (
                                <p className="text-slate-600 italic">
                                  Catatan: "{po.receivingReport.notes}"
                                </p>
                              )}
                            </div>
                          )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REKAP PENJUALAN HARIAN */}
          {pangkalanTab === 'REKAP' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-semibold text-lg text-slate-900">
                    Laporan Rekap Penjualan Hari Ini
                  </h2>
                  <p className="text-xs text-slate-500">
                    Log transaksi sah sesuai pencatatan NIK/KTP (Logbook Digital Pertamina)
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl tabular-nums">
                  <div className="text-xs">
                    <span className="text-slate-500">Terjual:</span>{' '}
                    <strong className="text-slate-900">{totalTubesSoldToday} Tabung</strong>
                  </div>
                  <span className="text-slate-300">|</span>
                  <div className="text-xs">
                    <span className="text-slate-500">Total Kas:</span>{' '}
                    <strong className="text-teal-700">{formatRupiah(totalRevenueToday)}</strong>
                  </div>
                </div>
              </div>

              {/* Mobile Card View Rekap Penjualan (HP) */}
              <div className="md:hidden divide-y divide-slate-100">
                {completedSales.length === 0 ? (
                  <div className="py-10 px-4 text-center text-slate-500 text-sm">
                    Belum ada transaksi selesai hari ini.
                  </div>
                ) : (
                  completedSales.map((sale) => (
                    <div key={sale.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-xs text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
                              {sale.bookingCode}
                            </span>
                            <span className="text-xs text-slate-500 tabular-nums">
                              {sale.completedAt || '-'}
                            </span>
                          </div>
                          <p className="font-semibold text-slate-900 mt-1">{sale.name}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-teal-700 text-sm tabular-nums">
                            {formatRupiah(sale.price)}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">{sale.qty} Tabung</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span className="font-mono tabular-nums">NIK: {sale.nik}</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                          {sale.category}
                        </span>
                      </div>

                      {sale.notes && (
                        <p className="text-xs italic text-amber-900 bg-amber-50 border border-amber-200/80 px-2.5 py-1.5 rounded-lg">
                          "{sale.notes}"
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Desktop Table View Rekap Penjualan (PC) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3.5 px-4 font-semibold">Jam Selesai</th>
                      <th className="py-3.5 px-4 font-semibold">Kode Tiket</th>
                      <th className="py-3.5 px-4 font-semibold">Nama Penerima</th>
                      <th className="py-3.5 px-4 font-semibold">NIK KTP</th>
                      <th className="py-3.5 px-4 font-semibold">Kategori</th>
                      <th className="py-3.5 px-4 font-semibold">Catatan</th>
                      <th className="py-3.5 px-4 font-semibold text-center">Qty</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {completedSales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                          {sale.completedAt || '-'}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-xs text-slate-800">
                          {sale.bookingCode}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{sale.name}</td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                          {sale.nik}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">{sale.category}</td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                          {sale.notes ? (
                            <span className="italic text-amber-900 bg-amber-50 border border-amber-200/80 px-2 py-1 rounded-lg inline-block">
                              "{sale.notes}"
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center font-semibold tabular-nums">
                          {sale.qty}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-teal-700 tabular-nums">
                          {formatRupiah(sale.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DATABASE PELANGGAN WARGA */}
          {pangkalanTab === 'PELANGGAN' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-semibold text-lg text-slate-900">
                    Database Warga Pelanggan Pangkalan
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Simpan &amp; perbarui data NIK pelanggan tetap. Warga baru yang memesan lewat
                    portal otomatis tercatat di sini.
                  </p>
                </div>

                <button
                  onClick={openAddCustomerModal}
                  className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shrink-0"
                >
                  <LucideIcon name="plus" className="w-4 h-4" />
                  <span>Tambah Pelanggan Baru</span>
                </button>
              </div>

              {/* Filter & Pencarian Pelanggan */}
              <div className="p-4 sm:p-5 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                  <LucideIcon
                    name="search"
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Cari Nama Warga, 16 Digit NIK, atau Alamat RT/RW..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {[
                    { id: 'ALL', label: `Semua (${customers.length})` },
                    { id: 'Rumah Tangga', label: 'Rumah Tangga' },
                    { id: 'Usaha Mikro', label: 'Usaha Mikro' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCustomerCategoryFilter(cat.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                        customerCategoryFilter === cat.id
                          ? 'bg-[#0B1320] text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Card View Database Pelanggan (HP) */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredCustomers.length === 0 ? (
                  <div className="py-10 px-4 text-center text-slate-500 text-sm">
                    Data pelanggan tidak ditemukan.
                  </div>
                ) : (
                  filteredCustomers.map((cust) => (
                    <div key={cust.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-semibold text-slate-900">{cust.name}</p>
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                                cust.category === 'Usaha Mikro'
                                  ? 'bg-sky-50 text-sky-700'
                                  : 'bg-teal-50 text-teal-700'
                              }`}
                            >
                              {cust.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{cust.address || '-'}</p>
                        </div>

                        {cust.status === 'AKTIF' ? (
                          <button
                            type="button"
                            onClick={() => openStatusChangeModal(cust, 'DITANGGUHKAN')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-1 rounded-lg shrink-0"
                          >
                            <LucideIcon name="user-check" className="w-3 h-3" /> Aktif
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openStatusChangeModal(cust, 'AKTIF')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-1 rounded-lg shrink-0"
                          >
                            <LucideIcon name="user-x" className="w-3 h-3" /> Ditangguhkan
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                        <div>
                          <span className="text-slate-400 block text-[11px]">NIK KTP</span>
                          <span className="font-mono text-slate-700 tabular-nums">{cust.nik}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">WhatsApp</span>
                          <span className="text-slate-700 tabular-nums">{cust.phone}</span>
                        </div>
                        <div className="col-span-2 flex items-center justify-between pt-1 border-t border-slate-200/60">
                          <span className="text-slate-500">Riwayat Ambil</span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {cust.totalPickedUp} Tbg ·{' '}
                            <span className="font-normal text-slate-500">{cust.lastPickup}</span>
                          </span>
                        </div>
                      </div>

                      {(cust.lastNote || cust.pangkalanReminder || cust.statusMessageForCustomer) && (
                        <div className="space-y-1.5">
                          {cust.lastNote && (
                            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2 py-1">
                              Catatan Pesanan: "{cust.lastNote}"
                            </p>
                          )}
                          {cust.pangkalanReminder && (
                            <p className="text-[11px] font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-md px-2 py-1 flex items-center gap-1">
                              <LucideIcon
                                name="alert-triangle"
                                className="w-3 h-3 text-rose-600 shrink-0"
                              />
                              <span>Pengingat: "{cust.pangkalanReminder}"</span>
                            </p>
                          )}
                          {cust.statusMessageForCustomer && (
                            <p className="text-[11px] text-sky-800 bg-sky-50 border border-sky-200 rounded-md px-2 py-1 flex items-center gap-1">
                              <LucideIcon name="info" className="w-3 h-3 text-sky-600 shrink-0" />
                              <span>Pesan ke Warga: "{cust.statusMessageForCustomer}"</span>
                            </p>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openStatusChangeModal(cust)}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-sky-200 bg-sky-50/70 text-sky-700 hover:bg-sky-100 text-xs font-medium transition-colors"
                        >
                          <LucideIcon name="user-check" className="w-3.5 h-3.5" />
                          <span>Ubah Status</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openCustomerReminderModal(cust)}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-xs font-medium transition-colors"
                        >
                          <LucideIcon name="alert-triangle" className="w-3.5 h-3.5" />
                          <span>Pengingat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditCustomerModal(cust)}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-medium transition-colors"
                        >
                          <LucideIcon name="edit-3" className="w-3.5 h-3.5" />
                          <span>Update</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openQuickBookModal(cust)}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#0B1320] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                        >
                          <LucideIcon name="zap" className="w-3.5 h-3.5 text-amber-400" />
                          <span>Antrekan</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Tabel Database Pelanggan (PC) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3.5 px-4 font-semibold">Nama &amp; Alamat RT/RW</th>
                      <th className="py-3.5 px-4 font-semibold">NIK KTP</th>
                      <th className="py-3.5 px-4 font-semibold">No. WhatsApp</th>
                      <th className="py-3.5 px-4 font-semibold">Kategori</th>
                      <th className="py-3.5 px-4 font-semibold text-center">Riwayat Ambil</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-500 text-sm">
                          Data pelanggan tidak ditemukan.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-900">{cust.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{cust.address || '-'}</p>
                            {cust.lastNote && (
                              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2 py-0.5 mt-1 inline-block">
                                Catatan Pesanan: "{cust.lastNote}"
                              </p>
                            )}
                            {cust.pangkalanReminder && (
                              <p className="text-[11px] font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-md px-2 py-0.5 mt-1 flex items-center gap-1 w-fit">
                                <LucideIcon
                                  name="alert-triangle"
                                  className="w-3 h-3 text-rose-600 shrink-0"
                                />
                                <span>Pengingat: "{cust.pangkalanReminder}"</span>
                              </p>
                            )}
                            {cust.statusMessageForCustomer && (
                              <p className="text-[11px] text-sky-800 bg-sky-50 border border-sky-200 rounded-md px-2 py-0.5 mt-1 flex items-center gap-1 w-fit">
                                <LucideIcon
                                  name="info"
                                  className="w-3 h-3 text-sky-600 shrink-0"
                                />
                                <span>Pesan ke Warga: "{cust.statusMessageForCustomer}"</span>
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                            {cust.nik}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums">
                            {cust.phone}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-xs font-medium px-2.5 py-0.5 rounded-md ${
                                cust.category === 'Usaha Mikro'
                                  ? 'bg-sky-50 text-sky-700'
                                  : 'bg-teal-50 text-teal-700'
                              }`}
                            >
                              {cust.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center tabular-nums">
                            <span className="font-semibold text-slate-900">
                              {cust.totalPickedUp} Tbg
                            </span>
                            <span className="block text-[11px] text-slate-400">
                              {cust.lastPickup}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            {cust.status === 'AKTIF' ? (
                              <button
                                type="button"
                                onClick={() => openStatusChangeModal(cust, 'DITANGGUHKAN')}
                                title="Klik untuk mengubah status pelanggan & kirim pesan ke pelanggan"
                                className="inline-flex items-center gap-1 text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                              >
                                <LucideIcon name="user-check" className="w-3.5 h-3.5" /> Aktif
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openStatusChangeModal(cust, 'AKTIF')}
                                title="Klik untuk mengubah status pelanggan & kirim pesan ke pelanggan"
                                className="inline-flex items-center gap-1 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                              >
                                <LucideIcon name="user-x" className="w-3.5 h-3.5" /> Ditangguhkan
                              </button>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => openStatusChangeModal(cust)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50/70 text-sky-700 hover:bg-sky-100 text-xs font-medium transition-colors"
                                title="Ubah Status & Tulis Pesan untuk Pelanggan"
                              >
                                <LucideIcon name="user-check" className="w-3.5 h-3.5" />
                                <span>Ubah Status</span>
                              </button>
                              <button
                                onClick={() => openCustomerReminderModal(cust)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-xs font-medium transition-colors"
                                title="Tambah / Edit Catatan Pengingat Pangkalan"
                              >
                                <LucideIcon name="alert-triangle" className="w-3.5 h-3.5" />
                                <span>Pengingat</span>
                              </button>
                              <button
                                onClick={() => openEditCustomerModal(cust)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-medium transition-colors"
                                title="Edit / Update Data Pelanggan"
                              >
                                <LucideIcon name="edit-3" className="w-3.5 h-3.5" />
                                <span>Update</span>
                              </button>
                              <button
                                onClick={() => openQuickBookModal(cust)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1320] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                                title="Buatkan Antrean Cepat untuk Pelanggan Ini"
                              >
                                <LucideIcon name="zap" className="w-3.5 h-3.5 text-amber-400" />
                                <span>Antrekan</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: PENGATURAN PROFIL PANGKALAN & HARGA JUAL (HET) */}
          {pangkalanTab === 'PENGATURAN' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSavePangkalanSettings}
                className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6"
              >
                <div>
                  <h2 className="font-display font-semibold text-lg text-slate-900">
                    Pengaturan Profil Pangkalan &amp; Harga Jual Eceran (HET)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Perubahan nama pangkalan, alamat, dan harga jual akan otomatis diperbarui di
                    Portal Warga, pesan WhatsApp, dan Portal Agen.
                  </p>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    1. Identitas &amp; Kontak Pangkalan
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Nama Pangkalan *
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsName}
                        onChange={(e) => setSettingsName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Nama Pemilik / Admin *
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsOwner}
                        onChange={(e) => setSettingsOwner(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Nomor WhatsApp Pangkalan
                      </label>
                      <input
                        type="text"
                        value={settingsPhone}
                        onChange={(e) => setSettingsPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Batas Jam Pengambilan Antrean
                      </label>
                      <input
                        type="text"
                        value={settingsDeadline}
                        onChange={(e) => setSettingsDeadline(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Alamat Lengkap Pangkalan *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsAddress}
                      onChange={(e) => setSettingsAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    2. Pengaturan Harga Jual ke Warga (HET)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Harga Jual LPG 3kg Subsidi (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1000"
                        step="500"
                        value={settingsHet3kg}
                        onChange={(e) => setSettingsHet3kg(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-base font-bold tabular-nums text-teal-800 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                      <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
                        Margin kotor per tabung:{' '}
                        <strong>
                          {formatRupiah((parseInt(settingsHet3kg, 10) || 0) - agenWholesale3kg)}
                        </strong>
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Harga Jual Bright Gas 12kg (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        min="10000"
                        step="1000"
                        value={settingsHet12kg}
                        onChange={(e) => setSettingsHet12kg(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-base font-bold tabular-nums text-slate-800 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-colors"
                  >
                    <LucideIcon name="save" className="w-4 h-4" />
                    <span>Simpan &amp; Terapkan ke Semua Portal</span>
                  </button>
                </div>
              </form>

              <div className="lg:col-span-4 space-y-4">
                <div className="bg-gradient-to-br from-[#0B1320] via-[#101E2E] to-[#0E3134] text-white p-6 rounded-2xl border border-slate-800 space-y-4">
                  <span className="inline-block text-[11px] uppercase tracking-wider font-semibold text-teal-300">
                    Pratinjau Tampilan Warga
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold">
                      {settingsName || 'Nama Pangkalan'}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">{settingsAddress}</p>
                  </div>
                  <div className="bg-white/[0.06] border border-white/10 p-4 rounded-xl flex items-center justify-between">
                    <span className="text-xs text-slate-300">Harga Jual LPG 3kg:</span>
                    <span className="font-display text-xl font-bold text-amber-300 tabular-nums">
                      {formatRupiah(parseInt(settingsHet3kg, 10) || 0)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed">
                    Setiap perubahan yang Anda simpan di formulir samping akan langsung diperbarui
                    pada link khusus warga dan template pesan WhatsApp.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                      <LucideIcon name="link-2" className="w-4 h-4" />
                      <span>Link Terpisah Portal Warga</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Bagikan link di bawah ini agar warga langsung membuka halaman pemesanan gas LPG.
                  </p>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] font-mono break-all text-slate-700">
                    {wargaPortalUrl}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopyWargaLinkOnly}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                    >
                      <LucideIcon name={copiedLinkOnly ? 'check' : 'copy'} className="w-3.5 h-3.5" />
                      <span>{copiedLinkOnly ? 'Link Tersalin' : 'Salin Link Warga'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenWargaLinkPreview}
                      className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors"
                    >
                      <span>Lihat</span>
                      <LucideIcon name="arrow-right" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODAL TAMBAH / UPDATE DATABASE PELANGGAN */}
          {showCustomerModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 my-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">
                      {editingCustomerId ? 'Update Data Pelanggan' : 'Tambah Pelanggan Baru'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Data warga pelanggan tetap pangkalan untuk validasi antrean cepat
                    </p>
                  </div>
                  <button
                    onClick={() => setShowCustomerModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveCustomer} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Lengkap Sesuai KTP *
                    </label>
                    <input
                      type="text"
                      required
                      value={custFormName}
                      onChange={(e) => setCustFormName(e.target.value)}
                      placeholder="Masukkan nama lengkap warga"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      NIK KTP (16 Digit) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={16}
                      value={custFormNik}
                      onChange={(e) => setCustFormNik(e.target.value.replace(/\D/g, ''))}
                      placeholder="320101xxxxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nomor WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={custFormPhone}
                        onChange={(e) => setCustFormPhone(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kategori
                      </label>
                      <select
                        value={custFormCategory}
                        onChange={(e) => setCustFormCategory(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      >
                        <option value="Rumah Tangga">Rumah Tangga</option>
                        <option value="Usaha Mikro">Usaha Mikro</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Alamat / RT-RW
                    </label>
                    <input
                      type="text"
                      value={custFormAddress}
                      onChange={(e) => setCustFormAddress(e.target.value)}
                      placeholder="Contoh: RT 02 / RW 05, Gang Melati"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Status Kelayakan Pelanggan
                    </label>
                    <select
                      value={custFormStatus}
                      onChange={(e) => setCustFormStatus(e.target.value as CustomerStatus)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    >
                      <option value="AKTIF">AKTIF (Boleh Melakukan Pemesanan)</option>
                      <option value="DITANGGUHKAN">
                        DITANGGUHKAN (Blokir Sementara / Perlu Verifikasi)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Catatan / Preferensi Pelanggan (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={custFormNote}
                      onChange={(e) => setCustFormNote(e.target.value)}
                      placeholder="Contoh: Sering ambil pagi atau jam operasional warung..."
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-rose-800 mb-1">
                      Catatan Pengingat Pangkalan (Belum Lunas / Pinjam Tabung / Dll.)
                    </label>
                    <textarea
                      rows={2}
                      value={custFormReminder}
                      onChange={(e) => setCustFormReminder(e.target.value)}
                      placeholder="Contoh: Belum lunas Rp 18.000 atau pinjam 1 tabung kosong..."
                      className="w-full px-3.5 py-2 text-sm border border-rose-200 bg-rose-50/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCustomerModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                    >
                      {editingCustomerId ? 'Simpan Perubahan' : 'Simpan Pelanggan'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL POP-UP UBAH STATUS PELANGGAN + CATATAN PESAN UNTUK DIBACA PELANGGAN */}
          {statusChangeModalData && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl ${
                        nextCustomerStatus === 'AKTIF'
                          ? 'bg-teal-50 text-teal-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      <LucideIcon
                        name={nextCustomerStatus === 'AKTIF' ? 'user-check' : 'user-x'}
                        className="w-5 h-5"
                      />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        Ubah Status &amp; Pesan Pelanggan
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {statusChangeModalData.name} · NIK {statusChangeModalData.nik}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setStatusChangeModalData(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleConfirmCustomerStatusChange} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Pilih Status Baru Pelanggan
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNextCustomerStatus('AKTIF')}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          nextCustomerStatus === 'AKTIF'
                            ? 'bg-teal-600 border-teal-600 text-white'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <LucideIcon name="user-check" className="w-4 h-4" />
                        <span>AKTIF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNextCustomerStatus('DITANGGUHKAN')}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          nextCustomerStatus === 'DITANGGUHKAN'
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <LucideIcon name="user-x" className="w-4 h-4" />
                        <span>DITANGGUHKAN</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Catatan Pesan untuk Dibaca Pelanggan (Tampil di Portal Warga)
                    </label>
                    <textarea
                      rows={3}
                      value={customerStatusMessageInput}
                      onChange={(e) => setCustomerStatusMessageInput(e.target.value)}
                      placeholder={
                        nextCustomerStatus === 'AKTIF'
                          ? 'Contoh: Akun Anda telah aktif kembali, silakan lakukan pemesanan gas...'
                          : 'Contoh: Akun ditangguhkan sementara karena belum melampirkan fotokopi KK terbaru...'
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                    <div className="space-y-1.5 mt-2">
                      <span className="text-[11px] font-medium text-slate-500 block">
                        Pilih template pesan cepat:
                      </span>
                      <div className="flex flex-col gap-1.5">
                        {STATUS_CUSTOMER_MESSAGE_PRESETS[nextCustomerStatus].map((tpl) => (
                          <button
                            type="button"
                            key={tpl}
                            onClick={() => setCustomerStatusMessageInput(tpl)}
                            className="text-left text-[11px] bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 hover:border-teal-200 px-2.5 py-1.5 rounded-lg transition-colors"
                          >
                            "{tpl}"
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setStatusChangeModalData(null)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors ${
                        nextCustomerStatus === 'AKTIF'
                          ? 'bg-teal-600 hover:bg-teal-700'
                          : 'bg-rose-600 hover:bg-rose-700'
                      }`}
                    >
                      Simpan Status &amp; Kirim Pesan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL CATATAN PENGINGAT PANGKALAN */}
          {reminderCustomer && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                      <LucideIcon name="alert-triangle" className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        Catatan Pengingat Pangkalan
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {reminderCustomer.name} · NIK {reminderCustomer.nik}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setReminderCustomer(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveCustomerReminder} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Isi Catatan Pengingat Internal Pangkalan
                    </label>
                    <textarea
                      rows={3}
                      value={reminderInput}
                      onChange={(e) => setReminderInput(e.target.value)}
                      placeholder="Contoh: Belum lunas 1 tabung, pinjam tabung melon, dll..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PANGKALAN_REMINDER_PRESETS.map((preset) => (
                        <button
                          type="button"
                          key={preset}
                          onClick={() => handleAppendReminderPreset(preset)}
                          className="text-[11px] font-medium bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setReminderCustomer(null)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                    >
                      Simpan Pengingat
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL ANTREAN CEPAT PELANGGAN */}
          {quickBookCustomer && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                      <LucideIcon name="zap" className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        Buatkan Antrean Cepat
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {quickBookCustomer.name} · NIK {quickBookCustomer.nik}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setQuickBookCustomer(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleConfirmQuickBook} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Catatan Pesanan Pelanggan (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={quickBookNote}
                      onChange={(e) => setQuickBookNote(e.target.value)}
                      placeholder="Contoh: Datang jam 10.00 atau titip ke anak..."
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setQuickBookCustomer(null)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                    >
                      Terbitkan Tiket Antrean
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL BAGIKAN LINK KE GRUP WA */}
          {showShareModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 my-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                      <LucideIcon name="share-2" className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        Link Portal Warga &amp; Grup WA
                      </h3>
                      <p className="text-xs text-slate-500">
                        Bagikan link langsung ke warga agar bisa langsung memesan tanpa sandi akses
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowShareModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                {/* Box Link Khusus Warga */}
                <div className="bg-teal-50/60 border border-teal-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-teal-900 flex items-center gap-1.5">
                      <LucideIcon name="link-2" className="w-4 h-4 text-teal-700" />
                      <span>Link Terpisah Portal Warga:</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={wargaPortalUrl}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-teal-200 rounded-lg text-slate-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyWargaLinkOnly}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      <LucideIcon name={copiedLinkOnly ? 'check' : 'copy'} className="w-3.5 h-3.5" />
                      <span>{copiedLinkOnly ? 'Tersalin' : 'Salin Link'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Format Pesan Siap Kirim ke Grup WA Warga:
                  </span>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-mono whitespace-pre-wrap text-slate-700 max-h-52 overflow-y-auto">
                    {waShareMessage}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyWAMessage}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                  >
                    {copiedWA ? (
                      <>
                        <LucideIcon name="check" className="w-4 h-4" />
                        <span>Tersalin ke Clipboard</span>
                      </>
                    ) : (
                      <>
                        <LucideIcon name="copy" className="w-4 h-4" />
                        <span>Salin Pesan &amp; Link WA</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenWargaLinkPreview}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
                  >
                    <span>Buka Link Warga</span>
                    <LucideIcon name="arrow-right" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL INPUT OFFLINE / LANSIA */}
          {showOfflineModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">
                      Penjualan Offline / Warga Lansia
                    </h3>
                    <p className="text-xs text-slate-500">
                      Catat langsung penyerahan tabung tanpa HP &amp; potong stok otomatis
                    </p>
                  </div>
                  <button
                    onClick={() => setShowOfflineModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleOfflineSale} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Penerima (Sesuai KTP) *
                    </label>
                    <input
                      type="text"
                      required
                      value={offlineName}
                      onChange={(e) => setOfflineName(e.target.value)}
                      placeholder="Masukkan nama warga"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      NIK KTP (16 Digit) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={16}
                      value={offlineNik}
                      onChange={(e) => setOfflineNik(e.target.value.replace(/\D/g, ''))}
                      placeholder="320101xxxxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={offlineCategory}
                      onChange={(e) => setOfflineCategory(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    >
                      <option value="Rumah Tangga (Lansia/Offline)">
                        Rumah Tangga (Lansia/Offline)
                      </option>
                      <option value="Usaha Mikro (Offline)">Usaha Mikro (Offline)</option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowOfflineModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                    >
                      Simpan &amp; Potong Stok
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL KONFIRMASI PENERIMAAN KIRIMAN AGEN */}
          {selectedPOForConfirm && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 my-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                      <LucideIcon name="clipboard-check" className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        Konfirmasi Penerimaan Kiriman
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {selectedPOForConfirm.id} · Dikirim {selectedPOForConfirm.qty} Tabung (
                        {selectedPOForConfirm.driver} - {selectedPOForConfirm.plate})
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedPOForConfirm(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <LucideIcon name="x-circle" className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmitConfirmReceive} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tabung Bocor / Rusak
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={selectedPOForConfirm.qty}
                        value={confirmLeakingQty}
                        onChange={(e) => setConfirmLeakingQty(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm font-semibold tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tabung Kurang / Selisih
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={selectedPOForConfirm.qty}
                        value={confirmMissingQty}
                        onChange={(e) => setConfirmMissingQty(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm font-semibold tabular-nums border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                    </div>
                  </div>

                  {(() => {
                    const leak = Math.max(0, parseInt(confirmLeakingQty, 10) || 0);
                    const miss = Math.max(0, parseInt(confirmMissingQty, 10) || 0);
                    const sellable = Math.max(0, selectedPOForConfirm.qty - (leak + miss));
                    const isOver = leak + miss > selectedPOForConfirm.qty;
                    return (
                      <div
                        className={`p-3.5 rounded-xl border flex items-center justify-between tabular-nums ${
                          isOver
                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                            : 'bg-teal-50/70 border-teal-200 text-teal-900'
                        }`}
                      >
                        <div>
                          <span className="text-xs font-semibold block">
                            Jumlah Tabung Layak Jual (Masuk Stok):
                          </span>
                          <span className="text-[11px] opacity-80">
                            {selectedPOForConfirm.qty} dikirim − ({leak} bocor + {miss} kurang)
                          </span>
                        </div>
                        <span className="font-display text-xl font-bold">
                          {isOver ? 'Tidak Valid' : `${sellable} Tabung`}
                        </span>
                      </div>
                    );
                  })()}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tag Cepat Kondisi &amp; Evaluasi Pengiriman (Opsional)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {RECEIVING_ISSUE_TAGS.map((tag) => {
                        const active = confirmTags.includes(tag);
                        return (
                          <button
                            type="button"
                            key={tag}
                            onClick={() => toggleConfirmTag(tag)}
                            className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                              active
                                ? 'bg-[#0B1320] border-[#0B1320] text-white'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Catatan Evaluasi / Pengingat untuk Agen
                    </label>
                    <textarea
                      rows={3}
                      value={confirmNotes}
                      onChange={(e) => setConfirmNotes(e.target.value)}
                      placeholder="Contoh: Mohon stok pengganti untuk tabung bocor pada kiriman berikutnya..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedPOForConfirm(null)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                    >
                      Simpan &amp; Masukkan ke Stok
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ========================================================================
          PORTAL 3: PORTAL WARGA
      ======================================================================== */}
      {activeRole === 'WARGA' && (
        <main className="max-w-md mx-auto px-4 pt-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="bg-gradient-to-br from-[#0B1320] via-[#101E2E] to-[#0E3134] text-white p-6 relative overflow-hidden">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-300 mb-2">
                <LucideIcon name="shield-check" className="w-3.5 h-3.5" />
                <span>Pangkalan Resmi Pertamina</span>
              </div>

              <h1 className="font-display text-xl font-bold tracking-tight">
                {activePangkalan.name}
              </h1>
              <p className="text-xs text-slate-300 mt-1 flex items-start gap-1.5">
                <LucideIcon name="map-pin" className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                <span>{activePangkalan.address}</span>
              </p>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="bg-white/[0.06] border border-white/10 rounded-2xl p-3.5">
                  <span className="text-[11px] text-slate-300 block">Sisa Kuota Tersedia</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activePangkalan.stock3kg > 0 && activePangkalan.isBookingOpen
                          ? 'bg-teal-400'
                          : 'bg-rose-400'
                      }`}
                    />
                    <span className="font-display text-xl font-bold text-white tabular-nums">
                      {activePangkalan.stock3kg}{' '}
                      <span className="text-xs font-normal text-slate-300">Tbg</span>
                    </span>
                  </div>
                </div>

                <div className="bg-white/[0.06] border border-white/10 rounded-2xl p-3.5">
                  <span className="text-[11px] text-slate-300 block">Harga Resmi (HET)</span>
                  <span className="font-display text-xl font-bold text-amber-300 mt-1 block tabular-nums">
                    {formatRupiah(activePangkalan.het3kg)}
                  </span>
                </div>
              </div>
            </div>

            {generatedTicket ? (
              <div className="p-6 space-y-5">
                <div className="text-center space-y-1">
                  <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto">
                    <LucideIcon name="check-circle-2" className="w-7 h-7" />
                  </div>
                  <h2 className="font-display font-bold text-lg text-slate-900">
                    Kuota Gas Berhasil Dikunci!
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tunjukkan tiket digital ini &amp; KTP asli ke petugas pangkalan
                  </p>
                </div>

                <div className="border-2 border-dashed border-teal-500/50 bg-teal-50/30 rounded-2xl p-5 relative">
                  <div className="flex items-center justify-between border-b border-teal-200/70 pb-4">
                    <div>
                      <span className="text-[11px] uppercase font-semibold text-slate-500">
                        Nomor Antrean
                      </span>
                      <p className="font-display text-3xl font-bold text-teal-800 tabular-nums">
                        {generatedTicket.queueNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] uppercase font-semibold text-slate-500">
                        Kode Booking
                      </span>
                      <p className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                        {generatedTicket.bookingCode}
                      </p>
                    </div>
                  </div>

                  <div className="my-4 flex flex-col items-center justify-center bg-white p-4 rounded-xl border border-slate-200">
                    <LucideIcon name="qr-code" className="w-24 h-24 text-slate-900" strokeWidth={1.5} />
                    <span className="text-[11px] font-mono text-slate-500 mt-1.5 tabular-nums">
                      {generatedTicket.bookingCode} · {generatedTicket.nik}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Pangkalan:</span>
                      <span className="font-semibold text-slate-900">{activePangkalan.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Nama Pemesan:</span>
                      <span className="font-semibold text-slate-900">{generatedTicket.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Kategori &amp; Jumlah:</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {generatedTicket.category} ({generatedTicket.qty} Tabung)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Bayar di Tempat:</span>
                      <span className="font-bold text-teal-700 tabular-nums">
                        {formatRupiah(generatedTicket.price)}
                      </span>
                    </div>
                    {generatedTicket.notes && (
                      <div className="pt-2 border-t border-teal-200/70">
                        <span className="text-slate-500 block mb-0.5">Catatan Pesanan:</span>
                        <p className="font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          "{generatedTicket.notes}"
                        </p>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-teal-200/70 text-amber-800 font-semibold tabular-nums">
                      <span>Batas Waktu Ambil:</span>
                      <span>Hari ini, {activePangkalan.pickupDeadline}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    onClick={() =>
                      addToast(
                        'Tiket Disimpan!',
                        'Silakan screenshot layar ini sebagai bukti pengambilan di pangkalan.'
                      )
                    }
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition-colors"
                  >
                    Simpan / Screenshot Tiket
                  </button>
                  <button
                    onClick={() => {
                      setGeneratedTicket(null);
                      setWargaNik('');
                      setWargaQty(1);
                      setWargaNotes('');
                      setWargaError('');
                      setAutoFilledCustomer(null);
                    }}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs"
                  >
                    Buat Pesanan Baru (Simulasi Warga Lain)
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6">
                {!activePangkalan.isBookingOpen || activePangkalan.stock3kg <= 0 ? (
                  <div className="text-center py-8 space-y-3">
                    <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
                      <LucideIcon name="x-circle" className="w-8 h-8" />
                    </div>
                    <h2 className="font-display font-bold text-lg text-slate-900">
                      {activePangkalan.stock3kg <= 0
                        ? 'Kuota Gas Hari Ini Habis'
                        : 'Pemesanan Sedang Ditutup'}
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Anda tidak perlu datang mengantre ke pangkalan. Pantau terus info jadwal
                      pengiriman berikutnya di Grup WhatsApp warga.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleWargaBooking} className="space-y-4">
                    <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
                      <LucideIcon name="info" className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Khusus Warga Terdaftar:</strong> Masukkan 16 digit NIK KTP Anda.
                        Hanya warga yang terdaftar di database pangkalan yang dapat mengambil
                        antrean sebelum pukul <strong>{activePangkalan.pickupDeadline}</strong>.
                      </span>
                    </div>

                    {wargaError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl flex items-start gap-2">
                        <LucideIcon name="alert-circle" className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{wargaError}</span>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Masukkan 16 Digit NIK KTP Anda *
                        </label>
                        <button
                          type="button"
                          onClick={handleCheckRegisteredNik}
                          className="text-[11px] font-semibold text-teal-700 hover:text-teal-800 underline"
                        >
                          Verifikasi NIK
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={16}
                        value={wargaNik}
                        onChange={(e) => handleWargaNikChange(e.target.value)}
                        placeholder="Contoh: 3201014502540003"
                        className="w-full px-3.5 py-3 text-base font-mono tabular-nums tracking-wide border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                      />
                      {!autoFilledCustomer && (
                        <span className="text-[11px] text-slate-400 mt-1 block">
                          Contoh NIK terdaftar:{' '}
                          <span className="font-mono">3201014502540003</span> (Mbah Sumiyati) atau{' '}
                          <span className="font-mono">3201016703750001</span> (Nuryati).
                        </span>
                      )}
                    </div>

                    {autoFilledCustomer && (
                      <div className="space-y-3">
                        <div
                          className={`p-4 rounded-2xl border space-y-2 ${
                            autoFilledCustomer.status === 'DITANGGUHKAN'
                              ? 'bg-rose-50 border-rose-200'
                              : 'bg-teal-50/60 border-teal-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                autoFilledCustomer.status === 'DITANGGUHKAN'
                                  ? 'text-rose-800'
                                  : 'text-teal-800'
                              }`}
                            >
                              <LucideIcon
                                name={
                                  autoFilledCustomer.status === 'DITANGGUHKAN'
                                    ? 'user-x'
                                    : 'user-check'
                                }
                                className="w-4 h-4 shrink-0"
                              />
                              <span>
                                {autoFilledCustomer.status === 'DITANGGUHKAN'
                                  ? 'Status Akun: DITANGGUHKAN'
                                  : 'Data Warga Terverifikasi'}
                              </span>
                            </span>
                            <span className="text-[11px] font-medium bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-700">
                              {autoFilledCustomer.category}
                            </span>
                          </div>

                          <div className="pt-1 border-t border-slate-200/70 space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="text-slate-500">Nama Lengkap:</span>
                              <span className="font-semibold text-slate-900">
                                {autoFilledCustomer.name}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Alamat / RT-RW:</span>
                              <span className="font-medium text-slate-700 text-right">
                                {autoFilledCustomer.address || '-'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">No. WhatsApp:</span>
                              <span className="font-medium text-slate-700 tabular-nums">
                                {autoFilledCustomer.phone || '-'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {autoFilledCustomer.statusMessageForCustomer && (
                          <div
                            className={`p-3 rounded-xl border text-xs space-y-1 ${
                              autoFilledCustomer.status === 'DITANGGUHKAN'
                                ? 'bg-rose-50 border-rose-300 text-rose-900'
                                : 'bg-sky-50 border-sky-200 text-sky-900'
                            }`}
                          >
                            <div className="font-semibold flex items-center gap-1.5">
                              <LucideIcon
                                name="message-square-warning"
                                className="w-3.5 h-3.5 shrink-0"
                              />
                              <span>Pesan Pemberitahuan dari Pangkalan:</span>
                            </div>
                            <p className="leading-relaxed">
                              "{autoFilledCustomer.statusMessageForCustomer}"
                            </p>
                          </div>
                        )}

                        {autoFilledCustomer.status === 'AKTIF' && (
                          <>
                            {autoFilledCustomer.category === 'Usaha Mikro' && (
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Jumlah Tabung (Kuota Usaha Mikro)
                                </label>
                                <select
                                  value={wargaQty}
                                  onChange={(e) => setWargaQty(Number(e.target.value))}
                                  className="w-full px-3 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                                >
                                  <option value={1}>1 Tabung</option>
                                  <option value={2}>2 Tabung (UMKM)</option>
                                </select>
                              </div>
                            )}

                            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                              <span className="text-xs text-slate-600">
                                Total Bayar di Pangkalan ({wargaQty} Tabung):
                              </span>
                              <span className="font-display text-base font-bold text-teal-700 tabular-nums">
                                {formatRupiah(wargaQty * activePangkalan.het3kg)}
                              </span>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Catatan Pesanan (Opsional)
                              </label>
                              <textarea
                                rows={2}
                                value={wargaNotes}
                                onChange={(e) => setWargaNotes(e.target.value)}
                                placeholder="Tulis catatan pesanan Anda di sini (opsional)..."
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={
                        !autoFilledCustomer || autoFilledCustomer.status === 'DITANGGUHKAN'
                      }
                      className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 ${
                        !autoFilledCustomer || autoFilledCustomer.status === 'DITANGGUHKAN'
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-teal-600 hover:bg-teal-700 text-white'
                      }`}
                    >
                      <span>
                        {!autoFilledCustomer
                          ? 'Masukkan NIK Terdaftar untuk Memesan'
                          : autoFilledCustomer.status === 'DITANGGUHKAN'
                            ? 'Akun Ditangguhkan — Tidak Dapat Memesan'
                            : 'Pesan & Ambil Nomor Antrean'}
                      </span>
                      <LucideIcon name="chevron-right" className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </main>
      )}

    </div>
  );
}
