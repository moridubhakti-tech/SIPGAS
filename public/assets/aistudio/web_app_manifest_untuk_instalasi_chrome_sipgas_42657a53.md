{
  "name": "SIPGAS - Sistem Distribusi & Antrean LPG",
  "short_name": "SIPGAS",
  "description": "Aplikasi penyaluran gas LPG dari agen ke pangkalan, database pelanggan, dan antrean booking warga.",
  "start_url": "./sipgas.html",
  "scope": "./",
  "display": "standalone",
  "background_color": "#f8fafc",
  "theme_color": "#065f46",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'%3E%3Crect width='192' height='192' rx='40' fill='%23065f46'/%3E%3Ccircle cx='96' cy='96' r='52' fill='%23fbbf24'/%3E%3Cpath d='M96 58c16 18 26 32 26 46a26 26 0 1 1-52 0c0-11 8-24 26-46z' fill='%23064e3b'/%3E%3C/svg%3E",
      "sizes": "192x192",
      "type": "image/svg+xml",
      "purpose": "any maskable"
    },
    {
      "src": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='104' fill='%23065f46'/%3E%3Ccircle cx='256' cy='256' r='138' fill='%23fbbf24'/%3E%3Cpath d='M256 154c43 48 69 85 69 122a69 69 0 1 1-138 0c0-29 21-64 69-122z' fill='%23064e3b'/%3E%3C/svg%3E",
      "sizes": "512x512",
      "type": "image/svg+xml",
      "purpose": "any maskable"
    }
  ]
}
```
```html:Aplikasi Sistem Distribusi & Booking Gas LPG (SIPGAS):sipgas.html
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#065f46" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="SIPGAS" />
  <link rel="manifest" href="manifest.json" />
  <title>SIPGAS - Sistem Distribusi & Antrean Digital Gas LPG</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts: Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <!-- React & ReactDOM (Production UMD) -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <!-- Babel Standalone untuk kompilasi JSX langsung di browser -->
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  <style>
    body {
      font-family: 'Inter', sans-serif;
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased">
  <div id="root"></div>

  <script type="text/babel">
    const { useState, useMemo, useEffect } = React;

    // Helper Komponen Ikon Lucide untuk Standalone HTML
    const LucideIcon = ({ name, className = "w-4 h-4", strokeWidth = 2 }) => {
      const svgHtml = useMemo(() => {
        if (!window.lucide || !window.lucide.icons || !window.lucide.icons[name]) {
          return '';
        }
        return window.lucide.icons[name].toSvg({
          class: className,
          'stroke-width': strokeWidth
        });
      }, [name, className, strokeWidth]);

      return (
        <span
          className="inline-flex items-center justify-center shrink-0"
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
      );
    };

    // --- DATA AWAL ---
    const INITIAL_PANGKALAN_LIST = [
      {
        id: 'PKL-001',
        accessCode: 'FHR123',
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
        lastUpdated: 'Baru saja'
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
        lastUpdated: '10 menit lalu'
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
        lastUpdated: '25 menit lalu'
      }
    ];

    const INITIAL_PO_ORDERS = [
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
        receivingReport: null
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
        receivingReport: null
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
          resolvedByAgent: false
        }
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
          resolvedByAgent: true
        }
      }
    ];

    const RECEIVING_ISSUE_TAGS = [
      'Karet Seal Rusak',
      'Tabung Mendesis/Bocor',
      'Segel Plastik Lepas',
      'Pengiriman Terlambat',
      'Sopir Ramah & Tepat Waktu'
    ];

    const INITIAL_BOOKINGS = [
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
        notes: 'Tabung melon hijau sudah kosong, ambil pagi.'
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
        notes: 'Untuk persiapan jualan soto, datang sekitar jam 09.30.'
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
        notes: ''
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
        notes: 'Titip ambilkan ke tetangga sebelah.'
      }
    ];

    const PANGKALAN_REMINDER_PRESETS = [
      'Belum lunas (kurang bayar)',
      'Pinjam tabung kosong',
      'Titip ambil ke keluarga',
      'Prioritas lansia / bantu angkat'
    ];

    const ARMADA_LIST = [
      { id: 'ARM-1', driver: 'Budi Santoso', plate: 'F 8492 WK', capacity: '200 Tabung' },
      { id: 'ARM-2', driver: 'Asep Supriatna', plate: 'F 9102 AB', capacity: '200 Tabung' },
      { id: 'ARM-3', driver: 'Joko Riyanto', plate: 'F 8115 CD', capacity: '150 Tabung' }
    ];

    const INITIAL_CUSTOMERS = [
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
        statusMessageForCustomer: ''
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
        statusMessageForCustomer: ''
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
        statusMessageForCustomer: ''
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
        statusMessageForCustomer: ''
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
          'Akun Anda ditangguhkan sementara karena belum melampirkan fotokopi KK terbaru. Silakan bawa KTP & KK asli saat ke pangkalan.'
      }
    ];

    const STATUS_CUSTOMER_MESSAGE_PRESETS = {
      AKTIF: [
        'Status akun Anda sudah AKTIF kembali. Silakan melakukan pemesanan tabung seperti biasa.',
        'Verifikasi data selesai, kuota subsidi Anda sudah dapat digunakan kembali.'
      ],
      DITANGGUHKAN: [
        'Akun ditangguhkan sementara karena belum melengkapi fotokopi KK / KTP terbaru.',
        'Mohon selesaikan pengembalian pinjaman tabung kosong terlebih dahulu di pangkalan.',
        'Melebihi batas kewajaran pengambilan mingguan, silakan konfirmasi langsung ke admin pangkalan.'
      ]
    };

    const formatRupiah = (num) => {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(num);
    };

    function App() {
      const [activeRole, setActiveRole] = useState('PANGKALAN');
      const [unlockedPangkalanIds, setUnlockedPangkalanIds] = useState([]);
      const [pangkalanAccessInput, setPangkalanAccessInput] = useState('');
      const [pangkalanAccessError, setPangkalanAccessError] = useState('');
      const [deferredPrompt, setDeferredPrompt] = useState(null);

      useEffect(() => {
        const handleBeforeInstallPrompt = (e) => {
          e.preventDefault();
          setDeferredPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        return () => {
          window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
      }, []);

      const handleInstallChromeApp = async () => {
        if (!deferredPrompt) {
          addToast(
            'Instal lewat Menu Chrome',
            'Ketuk ikon titik tiga (⋮) di pojok kanan atas Chrome lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".'
          );
          return;
        }
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
      };

      // Global Shared State
      const [agenStock3kg, setAgenStock3kg] = useState(1450);
      const [agenWholesale3kg, setAgenWholesale3kg] = useState(16000);
      const [agenWholesale12kg, setAgenWholesale12kg] = useState(175000);

      const [pangkalanList, setPangkalanList] = useState(INITIAL_PANGKALAN_LIST);
      const [poOrders, setPoOrders] = useState(INITIAL_PO_ORDERS);
      const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
      const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);

      const [toasts, setToasts] = useState([]);
      const addToast = (title, message, type = 'success') => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, title, message, type }]);
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4200);
      };

      // --- STATE PORTAL AGEN ---
      const [selectedPOForDispatch, setSelectedPOForDispatch] = useState(null);
      const [selectedArmada, setSelectedArmada] = useState(ARMADA_LIST[0].id);
      const [editAgenPrice3kg, setEditAgenPrice3kg] = useState(16000);
      const [editAgenPrice12kg, setEditAgenPrice12kg] = useState(175000);

      // --- STATE PORTAL PANGKALAN ---
      const activePangkalan = useMemo(
        () => pangkalanList.find((p) => p.id === 'PKL-001'),
        [pangkalanList]
      );
      const isPangkalanUnlocked = useMemo(
        () => activePangkalan && unlockedPangkalanIds.includes(activePangkalan.id),
        [activePangkalan, unlockedPangkalanIds]
      );

      const handleUnlockPangkalan = (e) => {
        e.preventDefault();
        if (!activePangkalan) return;
        const expectedCode = activePangkalan.accessCode || 'FHR123';
        if (pangkalanAccessInput.trim() === expectedCode) {
          setUnlockedPangkalanIds((prev) =>
            prev.includes(activePangkalan.id) ? prev : [...prev, activePangkalan.id]
          );
          setPangkalanAccessInput('');
          setPangkalanAccessError('');
          addToast(
            'Akses Portal Pangkalan Terbuka',
            `Kode akses valid untuk ${activePangkalan.name}.`
          );
        } else {
          setPangkalanAccessError(
            'Kode akses portal pangkalan salah. Masukkan kode akses yang sesuai (FHR123).'
          );
          addToast('Kode Akses Salah', 'Periksa kembali kode akses portal pangkalan.', 'error');
        }
      };

      const handleLockPangkalan = () => {
        if (!activePangkalan) return;
        setUnlockedPangkalanIds((prev) => prev.filter((id) => id !== activePangkalan.id));
        setPangkalanAccessInput('');
        setPangkalanAccessError('');
        addToast('Portal Pangkalan Dikunci', 'Sesi admin pangkalan telah dikunci kembali.');
      };

      const [pangkalanTab, setPangkalanTab] = useState('ANTREAN');
      const [searchQuery, setSearchQuery] = useState('');
      const [statusFilter, setStatusFilter] = useState('ALL');
      const [showShareModal, setShowShareModal] = useState(false);
      const [showOfflineModal, setShowOfflineModal] = useState(false);
      const [copiedWA, setCopiedWA] = useState(false);

      // Pengaturan Profil & Harga Pangkalan
      const [settingsName, setSettingsName] = useState(INITIAL_PANGKALAN_LIST[0].name);
      const [settingsOwner, setSettingsOwner] = useState(INITIAL_PANGKALAN_LIST[0].owner);
      const [settingsPhone, setSettingsPhone] = useState(INITIAL_PANGKALAN_LIST[0].phone);
      const [settingsAddress, setSettingsAddress] = useState(INITIAL_PANGKALAN_LIST[0].address);
      const [settingsHet3kg, setSettingsHet3kg] = useState(INITIAL_PANGKALAN_LIST[0].het3kg);
      const [settingsHet12kg, setSettingsHet12kg] = useState(INITIAL_PANGKALAN_LIST[0].het12kg);
      const [settingsDeadline, setSettingsDeadline] = useState(
        INITIAL_PANGKALAN_LIST[0].pickupDeadline
      );

      // Database Pelanggan
      const [customerSearch, setCustomerSearch] = useState('');
      const [customerCategoryFilter, setCustomerCategoryFilter] = useState('ALL');
      const [showCustomerModal, setShowCustomerModal] = useState(false);
      const [editingCustomerId, setEditingCustomerId] = useState(null);
      const [custFormName, setCustFormName] = useState('');
      const [custFormNik, setCustFormNik] = useState('');
      const [custFormPhone, setCustFormPhone] = useState('');
      const [custFormAddress, setCustFormAddress] = useState('');
      const [custFormCategory, setCustFormCategory] = useState('Rumah Tangga');
      const [custFormStatus, setCustFormStatus] = useState('AKTIF');
      const [custFormNote, setCustFormNote] = useState('');
      const [custFormReminder, setCustFormReminder] = useState('');

      // Modal Catatan Pengingat Pangkalan
      const [reminderCustomer, setReminderCustomer] = useState(null);
      const [reminderInput, setReminderInput] = useState('');

      // Modal Pop-Up Ubah Status Pelanggan + Catatan Pesan
      const [statusChangeModalData, setStatusChangeModalData] = useState(null);
      const [nextCustomerStatus, setNextCustomerStatus] = useState('AKTIF');
      const [customerStatusMessageInput, setCustomerStatusMessageInput] = useState('');

      // Modal Antrean Cepat
      const [quickBookCustomer, setQuickBookCustomer] = useState(null);
      const [quickBookNote, setQuickBookNote] = useState('');

      // Form Order ke Agen
      const [poQty, setPoQty] = useState(60);
      const [poProduct, setPoProduct] = useState('LPG 3kg (Subsidi)');

      // Modal Konfirmasi Penerimaan Kiriman Agen
      const [selectedPOForConfirm, setSelectedPOForConfirm] = useState(null);
      const [confirmLeakingQty, setConfirmLeakingQty] = useState(0);
      const [confirmMissingQty, setConfirmMissingQty] = useState(0);
      const [confirmTags, setConfirmTags] = useState([]);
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
      const [autoFilledCustomer, setAutoFilledCustomer] = useState(null);
      const [generatedTicket, setGeneratedTicket] = useState(null);

      // ============================================================================
      // HANDLERS: PORTAL AGEN
      // ============================================================================
      const handleSaveAgenPricing = (e) => {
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
        const armada = ARMADA_LIST.find((a) => a.id === selectedArmada);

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
                  plate: armada.plate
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

      const handleCreatePO = (e) => {
        e.preventDefault();
        const qtyNum = parseInt(poQty, 10);
        if (!qtyNum || qtyNum < 10) {
          addToast('Jumlah Minimal Order', 'Minimal order ke agen adalah 10 tabung.', 'error');
          return;
        }

        const unitWholesale = poProduct.includes('3kg') ? agenWholesale3kg : agenWholesale12kg;
        const newPO = {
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
          receivingReport: null
        };

        setPoOrders((prev) => [newPO, ...prev]);
        addToast(
          'Order (PO) Terkirim ke Agen!',
          `Permintaan ${qtyNum} tabung ${poProduct} (${formatRupiah(
            qtyNum * unitWholesale
          )}) masuk ke Portal Agen.`
        );
      };

      const handleSavePangkalanSettings = (e) => {
        e.preventDefault();
        const het3 = parseInt(settingsHet3kg, 10);
        const het12 = parseInt(settingsHet12kg, 10);

        if (!settingsName.trim() || !settingsAddress.trim() || !settingsOwner.trim()) {
          addToast('Data Profil Belum Lengkap', 'Nama pangkalan, pemilik, dan alamat wajib diisi.', 'error');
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
                  lastUpdated: 'Baru saja'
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

      const openEditCustomerModal = (cust) => {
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

      const openCustomerReminderModal = (cust) => {
        setReminderCustomer(cust);
        setReminderInput(cust.pangkalanReminder || '');
      };

      const handleAppendReminderPreset = (preset) => {
        setReminderInput((prev) => {
          if (!prev.trim()) return preset;
          if (prev.toLowerCase().includes(preset.toLowerCase())) return prev;
          return `${prev.trim()} • ${preset}`;
        });
      };

      const handleSaveCustomerReminder = (e) => {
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

      const openStatusChangeModal = (cust, targetStatus = null) => {
        const desiredStatus =
          targetStatus || (cust.status === 'AKTIF' ? 'DITANGGUHKAN' : 'AKTIF');
        setStatusChangeModalData(cust);
        setNextCustomerStatus(desiredStatus);
        setCustomerStatusMessageInput(
          cust.status === desiredStatus ? cust.statusMessageForCustomer || '' : ''
        );
      };

      const handleConfirmCustomerStatusChange = (e) => {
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
                  statusMessageForCustomer: cleanMsg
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
                  statusMessageForCustomer: cleanMsg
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

      const handleSaveCustomer = (e) => {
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
                    pangkalanReminder: custFormReminder.trim()
                  }
                : c
            )
          );
          addToast(
            'Data Pelanggan Diperbarui!',
            `Perubahan data atas nama ${custFormName.trim()} telah tersimpan.`
          );
        } else {
          const newCustomer = {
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
            statusMessageForCustomer: ''
          };
          setCustomers((prev) => [newCustomer, ...prev]);
          addToast(
            'Pelanggan Baru Ditambahkan!',
            `${newCustomer.name} berhasil disimpan ke database pelanggan pangkalan.`
          );
        }

        const previousCustomer = editingCustomerId
          ? customers.find((c) => c.id === editingCustomerId)
          : null;

        setShowCustomerModal(false);

        if (previousCustomer && previousCustomer.status !== custFormStatus) {
          openStatusChangeModal(
            {
              ...previousCustomer,
              name: custFormName.trim(),
              nik: custFormNik,
              status: previousCustomer.status
            },
            custFormStatus
          );
        }
      };

      const openQuickBookModal = (cust) => {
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

      const handleConfirmQuickBook = (e) => {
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

        const newTicket = {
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
          notes: cleanNote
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

      const openConfirmReceiveModal = (po) => {
        setSelectedPOForConfirm(po);
        setConfirmLeakingQty(0);
        setConfirmMissingQty(0);
        setConfirmTags([]);
        setConfirmNotes('');
      };

      const toggleConfirmTag = (tag) => {
        setConfirmTags((prev) =>
          prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
      };

      const handleSubmitConfirmReceive = (e) => {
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

        const report = {
          receivedAt: timeStr,
          leakingQty: leaking,
          missingQty: missing,
          sellableQty,
          tags: confirmTags,
          notes: confirmNotes.trim(),
          resolvedByAgent: totalDefect === 0 && !confirmNotes.trim()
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
                lastUpdated: 'Baru saja'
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

      const handleResolveEvaluation = (poId) => {
        setPoOrders((prev) =>
          prev.map((po) =>
            po.id === poId && po.receivingReport
              ? {
                  ...po,
                  receivingReport: { ...po.receivingReport, resolvedByAgent: true }
                }
              : po
          )
        );
        addToast(
          'Evaluasi Ditindaklanjuti!',
          `Laporan kendala pada ${poId} telah ditandai selesai / siap diganti.`
        );
      };

      const handleCompleteBooking = (bookingId) => {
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
                  lastPickup: `Hari ini, ${timeStr}`
                }
              : c
          )
        );

        addToast(
          'Tabung Diserahkan & Tercatat!',
          `Transaksi ${target.bookingCode} (${target.name}) masuk ke rekap penjualan.`
        );
      };

      const handleExpireBooking = (bookingId) => {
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

      const handleOfflineSale = (e) => {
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

        const newSale = {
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
          notes: ''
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
                    lastPickup: `Hari ini, ${timeStr}`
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
              statusMessageForCustomer: ''
            },
            ...prev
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
      const handleWargaNikChange = (rawNik) => {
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

      const handleWargaBooking = (e) => {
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

        const newTicket = {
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
          notes: cleanNote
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
            prev.map((c) =>
              c.nik === wargaNik ? { ...c, lastNote: cleanNote } : c
            )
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

      const waShareMessage = `🟢 *INFO STOK GAS LPG 3 KG* 🟢
*${activePangkalan.name}*
📍 ${activePangkalan.address}

✅ *Sisa Kuota Tersedia:* ${activePangkalan.stock3kg} Tabung
💰 *Harga Resmi (HET):* ${formatRupiah(activePangkalan.het3kg)} / tabung
⏰ *Batas Pengambilan:* Hari ini s/d pukul ${activePangkalan.pickupDeadline}

Agar tertib & tidak antre berdesakan, warga wajib mengambil nomor antrean melalui link berikut sebelum datang ke pangkalan:
👉 ${window.location.href.startsWith('http') ? window.location.href : 'https://sipgas.id/booking/berkah-jaya'}

_Syarat pengambilan: Membawa KTP asli sesuai NIK yang didaftarkan & tabung kosong._`;

      const handleCopyWAMessage = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(waShareMessage).catch(() => {});
        } else {
          const textArea = document.createElement('textarea');
          textArea.value = waShareMessage;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }
        setCopiedWA(true);
        addToast('Pesan WA Disalin!', 'Siap ditempel (Paste) ke Grup WhatsApp Warga.');
        setTimeout(() => setCopiedWA(false), 3000);
      };

      return (
        <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
          {/* TOAST NOTIFICATIONS */}
          <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border transition-all duration-300 bg-white ${
                  toast.type === 'error'
                    ? 'border-red-200'
                    : toast.type === 'warning'
                    ? 'border-amber-200'
                    : 'border-emerald-200'
                }`}
              >
                <div
                  className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                    toast.type === 'error'
                      ? 'bg-red-100 text-red-600'
                      : toast.type === 'warning'
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-emerald-100 text-emerald-600'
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
                  <p className="font-bold text-slate-900">{toast.title}</p>
                  <p className="text-slate-600 mt-0.5 leading-snug">{toast.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* TOP NAVIGATION & ROLE SWITCHER */}
          <header className="sticky top-0 z-40 bg-emerald-900 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 py-3">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-amber-400 text-emerald-950 p-2 rounded-xl shadow-inner">
                      <LucideIcon name="flame" className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-lg tracking-tight">SIPGAS</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full">
                          PWA Chrome
                        </span>
                      </div>
                      <p className="text-xs text-emerald-200">
                        Sistem Distribusi & Antrean Digital LPG
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleInstallChromeApp}
                    className="md:hidden inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
                  >
                    <LucideIcon name="download" className="w-3.5 h-3.5" />
                    <span>Instal</span>
                  </button>
                </div>

                {/* 3-Portal Switcher */}
                <div className="flex items-center bg-emerald-950/70 p-1 rounded-xl border border-emerald-700/60 overflow-x-auto">
                  <button
                    onClick={() => setActiveRole('AGEN')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex-1 sm:flex-initial justify-center ${
                      activeRole === 'AGEN'
                        ? 'bg-amber-400 text-emerald-950 shadow-sm'
                        : 'text-emerald-100 hover:bg-emerald-800/60'
                    }`}
                  >
                    <LucideIcon name="truck" className="w-4 h-4" />
                    <span>1. Portal Agen</span>
                  </button>

                  <button
                    onClick={() => setActiveRole('PANGKALAN')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex-1 sm:flex-initial justify-center ${
                      activeRole === 'PANGKALAN'
                        ? 'bg-amber-400 text-emerald-950 shadow-sm'
                        : 'text-emerald-100 hover:bg-emerald-800/60'
                    }`}
                  >
                    <LucideIcon name="store" className="w-4 h-4" />
                    <span>2. Portal Pangkalan</span>
                  </button>

                  <button
                    onClick={() => setActiveRole('WARGA')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex-1 sm:flex-initial justify-center ${
                      activeRole === 'WARGA'
                        ? 'bg-amber-400 text-emerald-950 shadow-sm'
                        : 'text-emerald-100 hover:bg-emerald-800/60'
                    }`}
                  >
                    <LucideIcon name="users" className="w-4 h-4" />
                    <span>3. Portal Warga</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleInstallChromeApp}
                  className="hidden md:inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold px-3.5 py-2 rounded-xl transition-all shrink-0"
                >
                  <LucideIcon name="download" className="w-4 h-4" />
                  <span>Instal di Chrome</span>
                </button>
              </div>
            </div>

            {/* Context Banner */}
            <div className="bg-emerald-800/90 border-t border-emerald-700/50 px-4 py-1.5 text-xs text-emerald-100">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <LucideIcon name="sparkles" className="w-3.5 h-3.5 text-amber-300" />
                  {activeRole === 'AGEN' &&
                    'Mode Admin PT. Gasindo Utama (Agen Resmi Pertamina) — Kelola harga tebus, PO pangkalan, & armada.'}
                  {activeRole === 'PANGKALAN' &&
                    `Mode Admin ${activePangkalan.name} — Kelola stok, harga HET, database warga, & antrean.`}
                  {activeRole === 'WARGA' &&
                    `Portal Booking Publik ${activePangkalan.name} — Tanpa login, dukung isi otomatis NIK pelanggan.`}
                </span>
                <span className="text-amber-300 font-medium">
                  Stok {activePangkalan.name}: {activePangkalan.stock3kg} Tabung • HET{' '}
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
                  <h1 className="text-2xl font-bold text-slate-900">Dashboard Agen LPG</h1>
                  <p className="text-sm text-slate-500">
                    PT. Gasindo Utama • Wilayah Distribusi Kabupaten Bogor
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-2 rounded-xl font-medium">
                  <LucideIcon name="refresh-cw" className="w-4 h-4 text-emerald-600" />
                  <span>Sinkronisasi Real-Time dengan 3 Pangkalan</span>
                </div>
              </div>

              {/* PANEL PENGATURAN HARGA TEBUS AGEN */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl shrink-0">
                      <LucideIcon name="settings" className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 text-base">
                        Pengaturan Harga Tebus Resmi (Agen ke Pangkalan)
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Perubahan harga tebus langsung berlaku pada kalkulasi estimasi tagihan saat
                        Pangkalan membuat PO baru.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveAgenPricing}
                    className="flex flex-wrap items-end gap-3"
                  >
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Harga Tebus LPG 3kg (Rp)
                      </label>
                      <input
                        type="number"
                        min="1000"
                        step="100"
                        value={editAgenPrice3kg}
                        onChange={(e) => setEditAgenPrice3kg(e.target.value)}
                        className="w-40 px-3 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Harga Tebus 12kg (Rp)
                      </label>
                      <input
                        type="number"
                        min="10000"
                        step="500"
                        value={editAgenPrice12kg}
                        onChange={(e) => setEditAgenPrice12kg(e.target.value)}
                        className="w-40 px-3 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
                    >
                      <LucideIcon name="save" className="w-4 h-4" />
                      <span>Simpan Harga Tebus</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">Stok Gudang Agen (3kg)</span>
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                      <LucideIcon name="package" className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {agenStock3kg.toLocaleString('id-ID')}{' '}
                    <span className="text-sm font-normal text-slate-500">Tabung</span>
                  </p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">
                    Siap didistribusikan ke pangkalan binaan
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">PO Pangkalan Masuk</span>
                    <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                      <LucideIcon name="clock" className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {poOrders.filter((p) => p.status === 'MENUNGGU_PERSETUJUAN').length}{' '}
                    <span className="text-sm font-normal text-slate-500">Pesanan Baru</span>
                  </p>
                  <p className="text-xs text-amber-600 font-medium mt-1">
                    Menunggu verifikasi & penjadwalan truk
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">Armada Aktif Mengirim</span>
                    <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                      <LucideIcon name="truck" className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {poOrders.filter((p) => p.status === 'DALAM_PENGIRIMAN').length}{' '}
                    <span className="text-sm font-normal text-slate-500">Truk di Jalan</span>
                  </p>
                  <p className="text-xs text-blue-600 font-medium mt-1">
                    Dari total {ARMADA_LIST.length} armada operasional
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-red-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">
                      Tabung Bocor / Selisih
                    </span>
                    <div className="p-2 bg-red-100 text-red-700 rounded-xl">
                      <LucideIcon name="alert-triangle" className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-red-600 mt-2">
                    {totalReportedDefectTubes}{' '}
                    <span className="text-sm font-normal text-slate-500">Tabung</span>
                  </p>
                  <p className="text-xs text-red-600 font-medium mt-1">
                    Belum ditindaklanjuti / penggantian
                  </p>
                </div>
              </div>

              {/* PANEL CATATAN EVALUASI */}
              <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
                <div className="p-5 bg-amber-50/80 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-amber-400 text-emerald-950 rounded-xl shrink-0">
                      <LucideIcon name="message-square-warning" className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 text-lg">
                        Catatan Evaluasi & Laporan Tabung Bermasalah dari Pangkalan
                      </h2>
                      <p className="text-xs text-slate-600">
                        Pengingat komplain tabung bocor, selisih pengiriman, & evaluasi kinerja armada
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold bg-white border border-amber-300 text-amber-900 px-3 py-1.5 rounded-xl w-fit">
                    {evaluationReports.filter((r) => !r.receivingReport.resolvedByAgent).length}{' '}
                    Perlu Tindak Lanjut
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
                      return (
                        <div
                          key={`eval-${po.id}`}
                          className={`p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 transition-colors ${
                            rep.resolvedByAgent ? 'bg-slate-50/60 opacity-80' : 'bg-white'
                          }`}
                        >
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-xs bg-slate-800 text-white px-2.5 py-0.5 rounded-md">
                                {po.id}
                              </span>
                              <span className="font-bold text-sm text-slate-900">
                                {po.pangkalanName}
                              </span>
                              <span className="text-xs text-slate-400">• {rep.receivedAt}</span>
                              {rep.leakingQty > 0 && (
                                <span className="text-xs font-bold bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full">
                                  {rep.leakingQty} Tabung Bocor/Rusak
                                </span>
                              )}
                              {rep.missingQty > 0 && (
                                <span className="text-xs font-bold bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full">
                                  {rep.missingQty} Tabung Kurang/Selisih
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-500">
                              Armada Pengirim: <strong>{po.driver}</strong> ({po.plate}) • Layak
                              Jual Masuk Stok: <strong>{rep.sellableQty}</strong> dari {po.qty}{' '}
                              Tabung
                            </p>

                            {rep.tags && rep.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {rep.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                                      tag.includes('Ramah')
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {rep.notes && (
                              <div className="bg-slate-50 border-l-4 border-amber-400 p-3 rounded-r-xl text-xs sm:text-sm text-slate-700 italic">
                                "{rep.notes}"
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-end shrink-0">
                            {rep.resolvedByAgent ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 px-3.5 py-2 rounded-xl">
                                <LucideIcon name="check-circle-2" className="w-4 h-4" />
                                Sudah Ditindaklanjuti / Diganti
                              </span>
                            ) : (
                              <button
                                onClick={() => handleResolveEvaluation(po.id)}
                                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
                              >
                                <LucideIcon name="check" className="w-4 h-4" />
                                <span>Tandai Sudah Ditindaklanjuti / Diganti</span>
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
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-slate-900 text-lg">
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
                              <span className="font-bold text-sm text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                                {po.id}
                              </span>
                              <span className="text-xs text-slate-400">{po.createdAt}</span>
                            </div>
                            <h3 className="font-bold text-slate-900 mt-1.5">{po.pangkalanName}</h3>
                            <p className="text-sm text-slate-600">
                              Order: <span className="font-semibold">{po.qty} Tabung</span> •{' '}
                              {po.product} ({formatRupiah(po.totalPrice)})
                            </p>
                          </div>

                          <div>
                            {po.status === 'MENUNGGU_PERSETUJUAN' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                                <LucideIcon name="clock" className="w-3.5 h-3.5" /> Menunggu Persetujuan
                              </span>
                            )}
                            {po.status === 'DALAM_PENGIRIMAN' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
                                <LucideIcon name="truck" className="w-3.5 h-3.5" /> Dalam Pengiriman
                              </span>
                            )}
                            {po.status === 'SELESAI' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                                <LucideIcon name="check-circle-2" className="w-3.5 h-3.5" /> Diterima Pangkalan
                              </span>
                            )}
                          </div>
                        </div>

                        {po.driver && (
                          <div className="mt-3 text-xs bg-slate-100 text-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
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
                              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all"
                            >
                              <LucideIcon name="truck" className="w-4 h-4" />
                              Setujui & Jadwalkan Kirim
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Monitoring Stok Pangkalan */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100">
                    <h2 className="font-bold text-slate-900 text-lg">
                      Monitoring Stok Pangkalan
                    </h2>
                    <p className="text-xs text-slate-500">
                      Pantau ketersediaan tabung untuk mencegah kekosongan wilayah
                    </p>
                  </div>

                  <div className="p-5 space-y-4">
                    {pangkalanList.map((pkl) => {
                      const pct = Math.min(
                        100,
                        Math.round((pkl.stock3kg / pkl.maxCapacity3kg) * 100)
                      );
                      const isLow = pkl.stock3kg <= 15;
                      return (
                        <div
                          key={pkl.id}
                          className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-bold text-slate-900 text-sm">{pkl.name}</h3>
                                {pkl.id === 'PKL-001' && (
                                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                                    Aktif Simulasi
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">{pkl.address}</p>
                            </div>
                            <span
                              className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                                pkl.stock3kg === 0
                                  ? 'bg-red-100 text-red-700'
                                  : isLow
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {pkl.stock3kg} / {pkl.maxCapacity3kg} Tabung
                            </span>
                          </div>

                          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                pkl.stock3kg === 0
                                  ? 'bg-red-500'
                                  : isLow
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Update: {pkl.lastUpdated}</span>
                            <span>
                              Portal Warga:{' '}
                              <strong
                                className={
                                  pkl.isBookingOpen ? 'text-emerald-600' : 'text-slate-400'
                                }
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
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-slate-900">Jadwalkan Pengiriman</h3>
                      <button
                        onClick={() => setSelectedPOForDispatch(null)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <LucideIcon name="x-circle" className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl text-sm space-y-1">
                      <p className="font-bold text-emerald-900">
                        {selectedPOForDispatch.pangkalanName}
                      </p>
                      <p className="text-emerald-700">
                        {selectedPOForDispatch.id} • {selectedPOForDispatch.qty} Tabung (
                        {selectedPOForDispatch.product})
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                        Pilih Sopir & Armada Truk
                      </label>
                      <div className="space-y-2">
                        {ARMADA_LIST.map((arm) => (
                          <label
                            key={arm.id}
                            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                              selectedArmada === arm.id
                                ? 'border-emerald-600 bg-emerald-50/60'
                                : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="armada"
                                checked={selectedArmada === arm.id}
                                onChange={() => setSelectedArmada(arm.id)}
                                className="text-emerald-600 focus:ring-emerald-500"
                              />
                              <div>
                                <p className="font-bold text-sm text-slate-900">{arm.driver}</p>
                                <p className="text-xs text-slate-500">
                                  Plat: {arm.plate} • Kapasitas {arm.capacity}
                                </p>
                              </div>
                            </div>
                            <LucideIcon name="truck" className="w-4 h-4 text-emerald-600" />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => setSelectedPOForDispatch(null)}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleApproveAndDispatch}
                        className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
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
          {activeRole === 'PANGKALAN' && !isPangkalanUnlocked && (
            <main className="max-w-md mx-auto px-4 pt-10">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-6 space-y-5">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
                    <LucideIcon name="shield-check" className="w-7 h-7" />
                  </div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {activePangkalan.name} • {activePangkalan.id}
                  </span>
                  <h1 className="text-xl font-extrabold text-slate-900">
                    Kode Akses Portal Pangkalan
                  </h1>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Masukkan kode akses khusus portal pangkalan untuk membuka kelola stok, harga HET,
                    database pelanggan, dan antrean warga.
                  </p>
                </div>

                {pangkalanAccessError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-start gap-2">
                    <LucideIcon name="alert-circle" className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{pangkalanAccessError}</span>
                  </div>
                )}

                <form onSubmit={handleUnlockPangkalan} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kode Akses Pangkalan *
                    </label>
                    <input
                      type="password"
                      required
                      value={pangkalanAccessInput}
                      onChange={(e) => {
                        setPangkalanAccessInput(e.target.value);
                        setPangkalanAccessError('');
                      }}
                      placeholder="Masukkan kode akses (contoh: FHR123)"
                      className="w-full px-3.5 py-3 text-sm font-mono font-bold tracking-wider border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">
                      Kode akses default pangkalan: <span className="font-mono font-bold text-slate-600">FHR123</span>
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all"
                  >
                    Buka Portal Pangkalan
                  </button>
                </form>
              </div>
            </main>
          )}

          {activeRole === 'PANGKALAN' && isPangkalanUnlocked && (
            <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
              {/* Top Profile & Quick Action Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-md">
                      ID: {activePangkalan.id}
                    </span>
                    <span className="bg-amber-100 text-amber-900 text-xs font-mono font-bold px-2.5 py-0.5 rounded-md">
                      Kode: {activePangkalan.accessCode || 'FHR123'}
                    </span>
                    <span className="text-xs text-slate-500">Pemilik: {activePangkalan.owner}</span>
                  </div>
                  <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                    {activePangkalan.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1 mt-0.5">
                    <LucideIcon name="map-pin" className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {activePangkalan.address}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => setShowOfflineModal(true)}
                    className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition-all"
                  >
                    <LucideIcon name="user-plus" className="w-4 h-4 text-amber-400" />
                    <span>Input Offline / Lansia</span>
                  </button>

                  <button
                    onClick={() => setShowShareModal(true)}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all"
                  >
                    <LucideIcon name="share-2" className="w-4 h-4" />
                    <span>Bagikan Link ke Grup WA</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLockPangkalan}
                    className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl transition-all"
                    title="Kunci kembali Portal Pangkalan"
                  >
                    <LucideIcon name="shield-check" className="w-4 h-4 text-emerald-600" />
                    <span>Kunci Portal</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Sisa Stok LPG 3kg
                    </span>
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                      <LucideIcon name="flame" className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {activePangkalan.stock3kg}
                    </span>
                    <span className="text-sm text-slate-500 font-medium">Tabung</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Non-Subsidi 12kg: <strong>{activePangkalan.stock12kg} Tabung</strong>
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Harga Resmi (HET)
                    </span>
                    <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                      <LucideIcon name="wallet" className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {formatRupiah(activePangkalan.het3kg)}
                  </p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">
                    Sesuai SK Gubernur (LPG 3kg)
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Portal Booking Warga
                    </span>
                    <button
                      onClick={togglePortalBooking}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg transition-all ${
                        activePangkalan.isBookingOpen
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      }`}
                    >
                      {activePangkalan.isBookingOpen ? 'Ubah: Tutup' : 'Ubah: Buka'}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        activePangkalan.isBookingOpen
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-red-500'
                      }`}
                    />
                    <span className="text-2xl font-extrabold text-slate-900">
                      {activePangkalan.isBookingOpen ? 'DIBUKA' : 'DITUTUP'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Batas ambil s/d {activePangkalan.pickupDeadline}
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Omzet Penjualan Hari Ini
                    </span>
                    <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                      <LucideIcon name="trending-up" className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {formatRupiah(totalRevenueToday)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    <strong>{totalTubesSoldToday} Tabung</strong> telah diserahkan ke warga
                  </p>
                </div>
              </div>

              {/* Banner Notifikasi Kiriman Agen yang Tiba */}
              {poOrders
                .filter(
                  (po) => po.pangkalanId === 'PKL-001' && po.status === 'DALAM_PENGIRIMAN'
                )
                .map((incoming) => (
                  <div
                    key={incoming.id}
                    className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="p-3 bg-amber-400 text-emerald-950 rounded-xl shrink-0">
                        <LucideIcon name="truck" className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                          Kiriman dari Agen Sedang Menuju Pangkalan
                        </span>
                        <h3 className="font-bold text-slate-900 text-base mt-0.5">
                          {incoming.id} — {incoming.qty} Tabung {incoming.product}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Sopir: <strong>{incoming.driver}</strong> ({incoming.plate}). Klik
                          konfirmasi jika truk sudah bongkar muat.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => openConfirmReceiveModal(incoming)}
                      className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-sm shrink-0 transition-all"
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
                  className={`px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                    pangkalanTab === 'ANTREAN'
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LucideIcon name="users" className="w-4 h-4" />
                  <span>Antrean & Booking Warga</span>
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full">
                    {bookings.filter((b) => b.status === 'MENUNGGU').length} Menunggu
                  </span>
                </button>

                <button
                  onClick={() => setPangkalanTab('ORDER_AGEN')}
                  className={`px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                    pangkalanTab === 'ORDER_AGEN'
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LucideIcon name="truck" className="w-4 h-4" />
                  <span>Order Tabung ke Agen</span>
                </button>

                <button
                  onClick={() => setPangkalanTab('REKAP')}
                  className={`px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                    pangkalanTab === 'REKAP'
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LucideIcon name="file-spreadsheet" className="w-4 h-4" />
                  <span>Rekap Penjualan Harian</span>
                </button>

                <button
                  onClick={() => setPangkalanTab('PELANGGAN')}
                  className={`px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                    pangkalanTab === 'PELANGGAN'
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LucideIcon name="database" className="w-4 h-4" />
                  <span>Database Pelanggan</span>
                  <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full">
                    {customers.length}
                  </span>
                </button>

                <button
                  onClick={() => setPangkalanTab('PENGATURAN')}
                  className={`px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                    pangkalanTab === 'PENGATURAN'
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LucideIcon name="settings" className="w-4 h-4" />
                  <span>Pengaturan Pangkalan & Harga</span>
                </button>
              </div>

              {/* TAB 1: DAFTAR ANTREAN & BOOKING WARGA */}
              {pangkalanTab === 'ANTREAN' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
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
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                      {[
                        { id: 'ALL', label: 'Semua' },
                        { id: 'MENUNGGU', label: 'Menunggu' },
                        { id: 'SELESAI', label: 'Selesai' },
                        { id: 'HANGUS', label: 'Hangus' }
                      ].map((st) => (
                        <button
                          key={st.id}
                          onClick={() => setStatusFilter(st.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                            statusFilter === st.id
                              ? 'bg-emerald-600 text-white'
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
                          className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-900 text-amber-300 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] uppercase font-bold text-emerald-200">
                                No.
                              </span>
                              <span className="text-base font-extrabold leading-tight">
                                {item.queueNumber}
                              </span>
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                                  {item.bookingCode}
                                </span>
                                <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                  {item.category}
                                </span>
                                <span className="text-xs text-slate-400">
                                  Pesan pukul {item.bookedAt}
                                </span>
                              </div>

                              <h3 className="font-bold text-slate-900 text-base mt-1">
                                {item.name}
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                NIK: <span className="font-mono">{item.nik}</span> • Kuota:{' '}
                                <strong>{item.qty} Tabung</strong> ({formatRupiah(item.price)})
                              </p>
                              {item.notes && (
                                <div className="mt-2 inline-flex items-start gap-1.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs px-3 py-1.5 rounded-xl max-w-xl">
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
                                  <div className="mt-1.5 inline-flex items-start gap-1.5 bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-1.5 rounded-xl max-w-xl">
                                    <LucideIcon
                                      name="alert-triangle"
                                      className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5"
                                    />
                                    <span>
                                      <strong>Pengingat Pangkalan:</strong> "{matchedCust.pangkalanReminder}"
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
                                  className="px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-all"
                                >
                                  Hanguskan
                                </button>
                                <button
                                  onClick={() => handleCompleteBooking(item.id)}
                                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
                                >
                                  <LucideIcon name="check" className="w-4 h-4" />
                                  <span>Validasi & Serahkan Tabung</span>
                                </button>
                              </>
                            )}

                            {item.status === 'SELESAI' && (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-xl">
                                <LucideIcon name="check-circle-2" className="w-4 h-4" />
                                Selesai ({item.completedAt})
                              </span>
                            )}

                            {item.status === 'HANGUS' && (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-100 text-red-700 px-3 py-1.5 rounded-xl">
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
                  <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
                    <h2 className="font-bold text-lg text-slate-900">
                      Buat Pesanan Baru ke Agen (PO)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pesanan akan langsung masuk ke dashboard PT. Gasindo Utama
                    </p>

                    <form onSubmit={handleCreatePO} className="mt-5 space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Jenis Tabung LPG
                        </label>
                        <select
                          value={poProduct}
                          onChange={(e) => setPoProduct(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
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
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Jumlah Tabung Dipesan
                        </label>
                        <input
                          type="number"
                          min="10"
                          max="200"
                          step="10"
                          value={poQty}
                          onChange={(e) => setPoQty(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <div className="flex gap-2 mt-2">
                          {[40, 60, 80, 100].map((preset) => (
                            <button
                              type="button"
                              key={preset}
                              onClick={() => setPoQty(preset)}
                              className="text-xs bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 px-2.5 py-1 rounded-lg font-medium transition-colors"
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
                        <span className="font-extrabold text-base text-emerald-700">
                          {formatRupiah(
                            (parseInt(poQty, 10) || 0) *
                              (poProduct.includes('3kg') ? agenWholesale3kg : agenWholesale12kg)
                          )}
                        </span>
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition-all"
                      >
                        <LucideIcon name="send" className="w-4 h-4" />
                        <span>Kirim Order ke Agen</span>
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                      <h2 className="font-bold text-lg text-slate-900">
                        Riwayat & Status Pengiriman Agen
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
                                  <span className="font-bold text-sm text-slate-900">{po.id}</span>
                                  <span className="text-xs text-slate-400">• {po.createdAt}</span>
                                </div>
                                <p className="text-sm text-slate-700 mt-1">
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
                                  <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl">
                                    Menunggu Konfirmasi Agen
                                  </span>
                                )}
                                {po.status === 'DALAM_PENGIRIMAN' && (
                                  <button
                                    onClick={() => openConfirmReceiveModal(po)}
                                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                                  >
                                    <LucideIcon name="clipboard-check" className="w-4 h-4" />
                                    <span>Konfirmasi Terima Barang</span>
                                  </button>
                                )}
                                {po.status === 'SELESAI' && (
                                  <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-xl">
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
                                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 text-xs space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold text-amber-900">
                                      Laporan Penerimaan ({po.receivingReport.receivedAt}):
                                    </span>
                                    <span
                                      className={`font-bold px-2 py-0.5 rounded ${
                                        po.receivingReport.resolvedByAgent
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-amber-200 text-amber-900'
                                      }`}
                                    >
                                      {po.receivingReport.resolvedByAgent
                                        ? 'Sudah Ditindaklanjuti Agen'
                                        : 'Menunggu Tindak Lanjut Agen'}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-3 text-slate-700">
                                    <span>
                                      Layak Jual: <strong>{po.receivingReport.sellableQty}</strong>
                                    </span>
                                    {po.receivingReport.leakingQty > 0 && (
                                      <span className="text-red-700 font-semibold">
                                        Bocor/Rusak: {po.receivingReport.leakingQty} Tabung
                                      </span>
                                    )}
                                    {po.receivingReport.missingQty > 0 && (
                                      <span className="text-orange-700 font-semibold">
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
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-lg text-slate-900">
                        Laporan Rekap Penjualan Hari Ini
                      </h2>
                      <p className="text-xs text-slate-500">
                        Log transaksi sah sesuai pencatatan NIK/KTP (Logbook Digital Pertamina)
                      </p>
                    </div>
                    <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
                      <div className="text-xs">
                        <span className="text-slate-500">Terjual:</span>{' '}
                        <strong className="text-slate-900">{totalTubesSoldToday} Tabung</strong>
                      </div>
                      <span className="text-slate-300">|</span>
                      <div className="text-xs">
                        <span className="text-slate-500">Total Kas:</span>{' '}
                        <strong className="text-emerald-700">
                          {formatRupiah(totalRevenueToday)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                          <th className="py-3.5 px-4 font-bold">Jam Selesai</th>
                          <th className="py-3.5 px-4 font-bold">Kode Tiket</th>
                          <th className="py-3.5 px-4 font-bold">Nama Penerima</th>
                          <th className="py-3.5 px-4 font-bold">NIK KTP</th>
                          <th className="py-3.5 px-4 font-bold">Kategori</th>
                          <th className="py-3.5 px-4 font-bold">Catatan</th>
                          <th className="py-3.5 px-4 font-bold text-center">Qty</th>
                          <th className="py-3.5 px-4 font-bold text-right">Nominal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {completedSales.map((sale) => (
                          <tr key={sale.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4 text-slate-600">{sale.completedAt || '-'}</td>
                            <td className="py-3.5 px-4 font-mono font-bold text-xs text-slate-800">
                              {sale.bookingCode}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-900">
                              {sale.name}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                              {sale.nik}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600">
                              {sale.category}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                              {sale.notes ? (
                                <span className="italic text-amber-900 bg-amber-50 border border-amber-200/80 px-2 py-1 rounded-lg inline-block">
                                  "{sale.notes}"
                                </span>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center font-bold">{sale.qty}</td>
                            <td className="py-3.5 px-4 text-right font-bold text-emerald-700">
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
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-bold text-lg text-slate-900">
                        Database Warga Pelanggan Pangkalan
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Simpan & perbarui data NIK pelanggan tetap. Warga baru yang memesan lewat
                        portal otomatis tercatat di sini.
                      </p>
                    </div>

                    <button
                      onClick={openAddCustomerModal}
                      className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition-all shrink-0"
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
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto">
                      {[
                        { id: 'ALL', label: `Semua (${customers.length})` },
                        { id: 'Rumah Tangga', label: 'Rumah Tangga' },
                        { id: 'Usaha Mikro', label: 'Usaha Mikro' }
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setCustomerCategoryFilter(cat.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                            customerCategoryFilter === cat.id
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tabel Database Pelanggan */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                          <th className="py-3.5 px-4 font-bold">Nama & Alamat RT/RW</th>
                          <th className="py-3.5 px-4 font-bold">NIK KTP</th>
                          <th className="py-3.5 px-4 font-bold">No. WhatsApp</th>
                          <th className="py-3.5 px-4 font-bold">Kategori</th>
                          <th className="py-3.5 px-4 font-bold text-center">Riwayat Ambil</th>
                          <th className="py-3.5 px-4 font-bold">Status</th>
                          <th className="py-3.5 px-4 font-bold text-right">Aksi</th>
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
                                <p className="font-bold text-slate-900">{cust.name}</p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {cust.address || '-'}
                                </p>
                                {cust.lastNote && (
                                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2 py-0.5 mt-1 inline-block">
                                    Catatan Pesanan: "{cust.lastNote}"
                                  </p>
                                )}
                                {cust.pangkalanReminder && (
                                  <p className="text-[11px] font-semibold text-red-800 bg-red-50 border border-red-200 rounded-md px-2 py-0.5 mt-1 flex items-center gap-1 w-fit">
                                    <LucideIcon
                                      name="alert-triangle"
                                      className="w-3 h-3 text-red-600 shrink-0"
                                    />
                                    <span>Pengingat: "{cust.pangkalanReminder}"</span>
                                  </p>
                                )}
                                {cust.statusMessageForCustomer && (
                                  <p className="text-[11px] text-blue-800 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5 mt-1 flex items-center gap-1 w-fit">
                                    <LucideIcon
                                      name="info"
                                      className="w-3 h-3 text-blue-600 shrink-0"
                                    />
                                    <span>Pesan ke Warga: "{cust.statusMessageForCustomer}"</span>
                                  </p>
                                )}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                                {cust.nik}
                              </td>
                              <td className="py-3.5 px-4 text-xs text-slate-600">{cust.phone}</td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${
                                    cust.category === 'Usaha Mikro'
                                      ? 'bg-blue-50 text-blue-700'
                                      : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  {cust.category}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className="font-bold text-slate-900">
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
                                    className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                                  >
                                    <LucideIcon name="user-check" className="w-3.5 h-3.5" /> Aktif
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openStatusChangeModal(cust, 'AKTIF')}
                                    title="Klik untuk mengubah status pelanggan & kirim pesan ke pelanggan"
                                    className="inline-flex items-center gap-1 text-xs font-bold bg-red-100 hover:bg-red-200 text-red-700 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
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
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-all"
                                    title="Ubah Status & Tulis Pesan untuk Pelanggan"
                                  >
                                    <LucideIcon name="user-check" className="w-3.5 h-3.5" />
                                    <span>Ubah Status</span>
                                  </button>
                                  <button
                                    onClick={() => openCustomerReminderModal(cust)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50/70 text-red-700 hover:bg-red-100 text-xs font-semibold transition-all"
                                    title="Tambah / Edit Catatan Pengingat Pangkalan"
                                  >
                                    <LucideIcon name="alert-triangle" className="w-3.5 h-3.5" />
                                    <span>Pengingat</span>
                                  </button>
                                  <button
                                    onClick={() => openEditCustomerModal(cust)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-all"
                                    title="Edit / Update Data Pelanggan"
                                  >
                                    <LucideIcon name="edit-3" className="w-3.5 h-3.5" />
                                    <span>Update</span>
                                  </button>
                                  <button
                                    onClick={() => openQuickBookModal(cust)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-emerald-950 text-xs font-bold transition-all"
                                    title="Buatkan Antrean Cepat untuk Pelanggan Ini"
                                  >
                                    <LucideIcon name="zap" className="w-3.5 h-3.5" />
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
                    className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6"
                  >
                    <div>
                      <h2 className="font-bold text-lg text-slate-900">
                        Pengaturan Profil Pangkalan & Harga Jual Eceran (HET)
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Perubahan nama pangkalan, alamat, dan harga jual akan otomatis diperbarui
                        di Portal Warga, pesan WhatsApp, dan Portal Agen.
                      </p>
                    </div>

                    <div className="space-y-4 pt-2 border-t border-slate-100">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                        1. Identitas & Kontak Pangkalan
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Nama Pangkalan *
                          </label>
                          <input
                            type="text"
                            required
                            value={settingsName}
                            onChange={(e) => setSettingsName(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Nama Pemilik / Admin *
                          </label>
                          <input
                            type="text"
                            required
                            value={settingsOwner}
                            onChange={(e) => setSettingsOwner(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Nomor WhatsApp Pangkalan
                          </label>
                          <input
                            type="text"
                            value={settingsPhone}
                            onChange={(e) => setSettingsPhone(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Batas Jam Pengambilan Antrean
                          </label>
                          <input
                            type="text"
                            value={settingsDeadline}
                            onChange={(e) => setSettingsDeadline(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Alamat Lengkap Pangkalan *
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsAddress}
                          onChange={(e) => setSettingsAddress(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                        2. Pengaturan Harga Jual ke Warga (HET)
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Harga Jual LPG 3kg Subsidi (Rp) *
                          </label>
                          <input
                            type="number"
                            required
                            min="1000"
                            step="500"
                            value={settingsHet3kg}
                            onChange={(e) => setSettingsHet3kg(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-base font-extrabold text-emerald-800 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          <span className="text-[11px] text-slate-500 mt-1 block">
                            Margin kotor per tabung:{' '}
                            <strong>
                              {formatRupiah(
                                (parseInt(settingsHet3kg, 10) || 0) - agenWholesale3kg
                              )}
                            </strong>
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Harga Jual Bright Gas 12kg (Rp) *
                          </label>
                          <input
                            type="number"
                            required
                            min="10000"
                            step="1000"
                            value={settingsHet12kg}
                            onChange={(e) => setSettingsHet12kg(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-base font-extrabold text-slate-800 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all"
                      >
                        <LucideIcon name="save" className="w-4 h-4" />
                        <span>Simpan & Terapkan ke Semua Portal</span>
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-emerald-900 text-white p-6 rounded-2xl shadow-md space-y-4">
                      <span className="text-[11px] uppercase tracking-wider font-bold bg-amber-400 text-emerald-950 px-2.5 py-1 rounded-md">
                        Pratinjau Tampilan Warga
                      </span>
                      <div>
                        <h3 className="text-xl font-extrabold">{settingsName || 'Nama Pangkalan'}</h3>
                        <p className="text-xs text-emerald-200 mt-1">{settingsAddress}</p>
                      </div>
                      <div className="bg-emerald-950/60 border border-emerald-700/60 p-4 rounded-xl flex items-center justify-between">
                        <span className="text-xs text-emerald-200">Harga Jual LPG 3kg:</span>
                        <span className="text-xl font-extrabold text-amber-300">
                          {formatRupiah(parseInt(settingsHet3kg, 10) || 0)}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-200 leading-relaxed">
                        Setiap perubahan yang Anda simpan di formulir samping akan langsung
                        diperbarui pada link publik warga dan template pesan WhatsApp.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* MODAL TAMBAH / UPDATE DATABASE PELANGGAN */}
              {showCustomerModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 my-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">
                          {editingCustomerId
                            ? 'Update Data Pelanggan'
                            : 'Tambah Pelanggan Baru'}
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
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Lengkap Sesuai KTP *
                        </label>
                        <input
                          type="text"
                          required
                          value={custFormName}
                          onChange={(e) => setCustFormName(e.target.value)}
                          placeholder="Masukkan nama lengkap warga"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          NIK KTP (16 Digit) *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={16}
                          value={custFormNik}
                          onChange={(e) => setCustFormNik(e.target.value.replace(/\D/g, ''))}
                          placeholder="320101xxxxxxxxxx"
                          className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nomor WhatsApp
                          </label>
                          <input
                            type="tel"
                            value={custFormPhone}
                            onChange={(e) => setCustFormPhone(e.target.value)}
                            placeholder="0812xxxxxxxx"
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Kategori
                          </label>
                          <select
                            value={custFormCategory}
                            onChange={(e) => setCustFormCategory(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
                          >
                            <option value="Rumah Tangga">Rumah Tangga</option>
                            <option value="Usaha Mikro">Usaha Mikro</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Alamat / RT-RW
                        </label>
                        <input
                          type="text"
                          value={custFormAddress}
                          onChange={(e) => setCustFormAddress(e.target.value)}
                          placeholder="Contoh: RT 02 / RW 05, Gang Melati"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Status Kelayakan Pelanggan
                        </label>
                        <select
                          value={custFormStatus}
                          onChange={(e) => setCustFormStatus(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
                        >
                          <option value="AKTIF">AKTIF (Boleh Melakukan Pemesanan)</option>
                          <option value="DITANGGUHKAN">
                            DITANGGUHKAN (Blokir Sementara / Perlu Verifikasi)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Catatan / Preferensi Pelanggan (Opsional)
                        </label>
                        <textarea
                          rows={2}
                          value={custFormNote}
                          onChange={(e) => setCustFormNote(e.target.value)}
                          placeholder="Contoh: Sering ambil pagi atau jam operasional warung..."
                          className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-red-800 mb-1">
                          Catatan Pengingat Pangkalan (Belum Lunas / Pinjam Tabung / Dll.)
                        </label>
                        <textarea
                          rows={2}
                          value={custFormReminder}
                          onChange={(e) => setCustFormReminder(e.target.value)}
                          placeholder="Contoh: Belum lunas Rp 18.000 atau pinjam 1 tabung kosong..."
                          className="w-full px-3.5 py-2 text-sm border border-red-200 bg-red-50/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowCustomerModal(false)}
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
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
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-xl ${
                            nextCustomerStatus === 'AKTIF'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          <LucideIcon
                            name={nextCustomerStatus === 'AKTIF' ? 'user-check' : 'user-x'}
                            className="w-5 h-5"
                          />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">
                            Ubah Status & Pesan Pelanggan
                          </h3>
                          <p className="text-xs text-slate-500">
                            {statusChangeModalData.name} • NIK {statusChangeModalData.nik}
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
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Pilih Status Baru Pelanggan
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setNextCustomerStatus('AKTIF')}
                            className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              nextCustomerStatus === 'AKTIF'
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <LucideIcon name="user-check" className="w-4 h-4" />
                            <span>AKTIF</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setNextCustomerStatus('DITANGGUHKAN')}
                            className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              nextCustomerStatus === 'DITANGGUHKAN'
                                ? 'bg-red-600 border-red-600 text-white'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <LucideIcon name="user-x" className="w-4 h-4" />
                            <span>DITANGGUHKAN</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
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
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <div className="space-y-1.5 mt-2">
                          <span className="text-[11px] font-semibold text-slate-500 block">
                            Pilih template pesan cepat:
                          </span>
                          <div className="flex flex-col gap-1.5">
                            {STATUS_CUSTOMER_MESSAGE_PRESETS[nextCustomerStatus].map((tpl) => (
                              <button
                                type="button"
                                key={tpl}
                                onClick={() => setCustomerStatusMessageInput(tpl)}
                                className="text-left text-[11px] bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 border border-slate-200 hover:border-emerald-200 px-2.5 py-1.5 rounded-lg transition-colors"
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
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className={`flex-1 py-2.5 rounded-xl text-white text-sm font-bold ${
                            nextCustomerStatus === 'AKTIF'
                              ? 'bg-emerald-600 hover:bg-emerald-700'
                              : 'bg-red-600 hover:bg-red-700'
                          }`}
                        >
                          Simpan Status & Kirim Pesan
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* MODAL CATATAN PENGINGAT PANGKALAN */}
              {reminderCustomer && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-red-100 text-red-700 rounded-xl">
                          <LucideIcon name="alert-triangle" className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">
                            Catatan Pengingat Pangkalan
                          </h3>
                          <p className="text-xs text-slate-500">
                            {reminderCustomer.name} • NIK {reminderCustomer.nik}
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
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Isi Catatan Pengingat Internal Pangkalan
                        </label>
                        <textarea
                          rows={3}
                          value={reminderInput}
                          onChange={(e) => setReminderInput(e.target.value)}
                          placeholder="Contoh: Belum lunas 1 tabung, pinjam tabung melon, dll..."
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {PANGKALAN_REMINDER_PRESETS.map((preset) => (
                            <button
                              type="button"
                              key={preset}
                              onClick={() => handleAppendReminderPreset(preset)}
                              className="text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg transition-colors"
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
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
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
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                          <LucideIcon name="zap" className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">
                            Buatkan Antrean Cepat
                          </h3>
                          <p className="text-xs text-slate-500">
                            {quickBookCustomer.name} • NIK {quickBookCustomer.nik}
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
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Catatan Pesanan Pelanggan (Opsional)
                        </label>
                        <textarea
                          rows={2}
                          value={quickBookNote}
                          onChange={(e) => setQuickBookNote(e.target.value)}
                          placeholder="Contoh: Datang jam 10.00 atau titip ke anak..."
                          className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setQuickBookCustomer(null)}
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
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
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                          <LucideIcon name="share-2" className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">
                            Bagikan Portal Booking ke Grup WA
                          </h3>
                          <p className="text-xs text-slate-500">
                            Warga dapat cek sisa stok & ambil antrean langsung dari HP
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

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-mono whitespace-pre-wrap text-slate-700 max-h-60 overflow-y-auto">
                      {waShareMessage}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyWAMessage}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all"
                      >
                        {copiedWA ? (
                          <>
                            <LucideIcon name="check" className="w-4 h-4" />
                            <span>Tersalin ke Clipboard</span>
                          </>
                        ) : (
                          <>
                            <LucideIcon name="copy" className="w-4 h-4" />
                            <span>Salin Pesan & Link WA</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowShareModal(false);
                          setActiveRole('WARGA');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-sm font-bold transition-all"
                      >
                        <span>Buka Portal Warga</span>
                        <LucideIcon name="arrow-right" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* MODAL INPUT OFFLINE / LANSIA */}
              {showOfflineModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">
                          Penjualan Offline / Warga Lansia
                        </h3>
                        <p className="text-xs text-slate-500">
                          Catat langsung penyerahan tabung tanpa HP & potong stok otomatis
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
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Penerima (Sesuai KTP) *
                        </label>
                        <input
                          type="text"
                          required
                          value={offlineName}
                          onChange={(e) => setOfflineName(e.target.value)}
                          placeholder="Masukkan nama warga"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          NIK KTP (16 Digit) *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={16}
                          value={offlineNik}
                          onChange={(e) => setOfflineNik(e.target.value.replace(/\D/g, ''))}
                          placeholder="320101xxxxxxxxxx"
                          className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Kategori
                        </label>
                        <select
                          value={offlineCategory}
                          onChange={(e) => setOfflineCategory(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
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
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                        >
                          Simpan & Potong Stok
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* MODAL KONFIRMASI PENERIMAAN KIRIMAN AGEN */}
              {selectedPOForConfirm && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 my-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                          <LucideIcon name="clipboard-check" className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">
                            Konfirmasi Penerimaan Kiriman
                          </h3>
                          <p className="text-xs text-slate-500">
                            {selectedPOForConfirm.id} • Dikirim {selectedPOForConfirm.qty} Tabung (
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
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Tabung Bocor / Rusak
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={selectedPOForConfirm.qty}
                            value={confirmLeakingQty}
                            onChange={(e) => setConfirmLeakingQty(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Tabung Kurang / Selisih
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={selectedPOForConfirm.qty}
                            value={confirmMissingQty}
                            onChange={(e) => setConfirmMissingQty(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                            className={`p-3.5 rounded-xl border flex items-center justify-between ${
                              isOver
                                ? 'bg-red-50 border-red-200 text-red-700'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            }`}
                          >
                            <div>
                              <span className="text-xs font-bold block">
                                Jumlah Tabung Layak Jual (Masuk Stok):
                              </span>
                              <span className="text-[11px] opacity-80">
                                {selectedPOForConfirm.qty} dikirim − ({leak} bocor + {miss} kurang)
                              </span>
                            </div>
                            <span className="text-xl font-extrabold">
                              {isOver ? 'Tidak Valid' : `${sellable} Tabung`}
                            </span>
                          </div>
                        );
                      })()}

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Tag Cepat Kondisi & Evaluasi Pengiriman (Opsional)
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {RECEIVING_ISSUE_TAGS.map((tag) => {
                            const active = confirmTags.includes(tag);
                            return (
                              <button
                                type="button"
                                key={tag}
                                onClick={() => toggleConfirmTag(tag)}
                                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                                  active
                                    ? 'bg-amber-400 border-amber-500 text-emerald-950'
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
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Catatan Evaluasi / Pengingat untuk Agen
                        </label>
                        <textarea
                          rows={3}
                          value={confirmNotes}
                          onChange={(e) => setConfirmNotes(e.target.value)}
                          placeholder="Contoh: Mohon stok pengganti untuk tabung bocor pada kiriman berikutnya..."
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="flex gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedPOForConfirm(null)}
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm"
                        >
                          Simpan & Masukkan ke Stok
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
              <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
                <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 text-white p-6 relative overflow-hidden">
                  <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-semibold text-amber-300 mb-3">
                    <LucideIcon name="shield-check" className="w-3.5 h-3.5" />
                    <span>Pangkalan Resmi Pertamina</span>
                  </div>

                  <h1 className="text-xl font-extrabold tracking-tight">
                    {activePangkalan.name}
                  </h1>
                  <p className="text-xs text-emerald-100 mt-1 flex items-start gap-1.5">
                    <LucideIcon name="map-pin" className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                    <span>{activePangkalan.address}</span>
                  </p>

                  <div className="grid grid-cols-2 gap-3 mt-5">
                    <div className="bg-emerald-950/60 border border-emerald-500/30 rounded-2xl p-3">
                      <span className="text-[11px] text-emerald-200 block">
                        Sisa Kuota Tersedia
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            activePangkalan.stock3kg > 0 && activePangkalan.isBookingOpen
                              ? 'bg-emerald-400 animate-ping'
                              : 'bg-red-400'
                          }`}
                        />
                        <span className="text-xl font-extrabold text-white">
                          {activePangkalan.stock3kg} <span className="text-xs font-normal">Tbg</span>
                        </span>
                      </div>
                    </div>

                    <div className="bg-emerald-950/60 border border-emerald-500/30 rounded-2xl p-3">
                      <span className="text-[11px] text-emerald-200 block">
                        Harga Resmi (HET)
                      </span>
                      <span className="text-xl font-extrabold text-amber-300 mt-1 block">
                        {formatRupiah(activePangkalan.het3kg)}
                      </span>
                    </div>
                  </div>
                </div>

                {generatedTicket ? (
                  <div className="p-6 space-y-5">
                    <div className="text-center space-y-1">
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <LucideIcon name="check-circle-2" className="w-7 h-7" />
                      </div>
                      <h2 className="font-extrabold text-lg text-slate-900">
                        Kuota Gas Berhasil Dikunci!
                      </h2>
                      <p className="text-xs text-slate-500">
                        Tunjukkan tiket digital ini & KTP asli ke petugas pangkalan
                      </p>
                    </div>

                    <div className="border-2 border-dashed border-emerald-400 bg-emerald-50/50 rounded-2xl p-5 relative">
                      <div className="flex items-center justify-between border-b border-emerald-200 pb-4">
                        <div>
                          <span className="text-[11px] uppercase font-bold text-slate-500">
                            Nomor Antrean
                          </span>
                          <p className="text-3xl font-extrabold text-emerald-800">
                            {generatedTicket.queueNumber}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] uppercase font-bold text-slate-500">
                            Kode Booking
                          </span>
                          <p className="text-lg font-mono font-extrabold text-slate-900">
                            {generatedTicket.bookingCode}
                          </p>
                        </div>
                      </div>

                      <div className="my-4 flex flex-col items-center justify-center bg-white p-4 rounded-xl border border-slate-200">
                        <LucideIcon name="qr-code" className="w-24 h-24 text-slate-800" strokeWidth={1.5} />
                        <span className="text-[11px] font-mono text-slate-500 mt-1.5">
                          {generatedTicket.bookingCode} • {generatedTicket.nik}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Pangkalan:</span>
                          <span className="font-bold text-slate-900">{activePangkalan.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Nama Pemesan:</span>
                          <span className="font-bold text-slate-900">{generatedTicket.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Kategori & Jumlah:</span>
                          <span className="font-bold text-slate-900">
                            {generatedTicket.category} ({generatedTicket.qty} Tabung)
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Total Bayar di Tempat:</span>
                          <span className="font-extrabold text-emerald-700">
                            {formatRupiah(generatedTicket.price)}
                          </span>
                        </div>
                        {generatedTicket.notes && (
                          <div className="pt-2 border-t border-emerald-200">
                            <span className="text-slate-500 block mb-0.5">Catatan Pesanan:</span>
                            <p className="font-semibold text-amber-900 bg-amber-100/70 border border-amber-200 rounded-lg px-2.5 py-1.5">
                              "{generatedTicket.notes}"
                            </p>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-emerald-200 text-amber-800 font-semibold">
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
                        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all"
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
                        className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs"
                      >
                        Buat Pesanan Baru (Simulasi Warga Lain)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6">
                    {!activePangkalan.isBookingOpen || activePangkalan.stock3kg <= 0 ? (
                      <div className="text-center py-8 space-y-3">
                        <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                          <LucideIcon name="x-circle" className="w-8 h-8" />
                        </div>
                        <h2 className="font-bold text-lg text-slate-900">
                          {activePangkalan.stock3kg <= 0
                            ? 'Kuota Gas Hari Ini Habis'
                            : 'Pemesanan Sedang Ditutup'}
                        </h2>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Anda tidak perlu datang mengantre ke pangkalan. Pantau terus info
                          jadwal pengiriman berikutnya di Grup WhatsApp warga.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleWargaBooking} className="space-y-4">
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
                          <LucideIcon name="info" className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            <strong>Khusus Warga Terdaftar:</strong> Masukkan 16 digit NIK KTP Anda.
                            Hanya warga yang terdaftar di database pangkalan yang dapat mengambil antrean sebelum pukul{' '}
                            <strong>{activePangkalan.pickupDeadline}</strong>.
                          </span>
                        </div>

                        {wargaError && (
                          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-start gap-2">
                            <LucideIcon name="alert-circle" className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{wargaError}</span>
                          </div>
                        )}

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-700">
                              Masukkan 16 Digit NIK KTP Anda *
                            </label>
                            <button
                              type="button"
                              onClick={handleCheckRegisteredNik}
                              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline"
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
                            className="w-full px-3.5 py-3 text-base font-mono tracking-wide border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          {!autoFilledCustomer && (
                            <span className="text-[11px] text-slate-400 mt-1 block">
                              Contoh NIK terdaftar: <span className="font-mono">3201014502540003</span> (Mbah Sumiyati) atau{' '}
                              <span className="font-mono">3201016703750001</span> (Nuryati).
                            </span>
                          )}
                        </div>

                        {autoFilledCustomer && (
                          <div className="space-y-3">
                            <div
                              className={`p-4 rounded-2xl border space-y-2 ${
                                autoFilledCustomer.status === 'DITANGGUHKAN'
                                  ? 'bg-red-50 border-red-200'
                                  : 'bg-emerald-50/70 border-emerald-200'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                                    autoFilledCustomer.status === 'DITANGGUHKAN'
                                      ? 'text-red-800'
                                      : 'text-emerald-800'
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
                                <span className="text-[11px] font-semibold bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-700">
                                  {autoFilledCustomer.category}
                                </span>
                              </div>

                              <div className="pt-1 border-t border-slate-200/70 space-y-1 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Nama Lengkap:</span>
                                  <span className="font-bold text-slate-900">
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
                                  <span className="font-medium text-slate-700">
                                    {autoFilledCustomer.phone || '-'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {autoFilledCustomer.statusMessageForCustomer && (
                              <div
                                className={`p-3 rounded-xl border text-xs space-y-1 ${
                                  autoFilledCustomer.status === 'DITANGGUHKAN'
                                    ? 'bg-red-50 border-red-300 text-red-900'
                                    : 'bg-blue-50 border-blue-200 text-blue-900'
                                }`}
                              >
                                <div className="font-bold flex items-center gap-1.5">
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
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                      Jumlah Tabung (Kuota Usaha Mikro)
                                    </label>
                                    <select
                                      value={wargaQty}
                                      onChange={(e) => setWargaQty(Number(e.target.value))}
                                      className="w-full px-3 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-white"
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
                                  <span className="text-base font-extrabold text-emerald-700">
                                    {formatRupiah(wargaQty * activePangkalan.het3kg)}
                                  </span>
                                </div>

                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Catatan Pesanan (Opsional)
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={wargaNotes}
                                    onChange={(e) => setWargaNotes(e.target.value)}
                                    placeholder="Tulis catatan pesanan Anda di sini (opsional)..."
                                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={!autoFilledCustomer || autoFilledCustomer.status === 'DITANGGUHKAN'}
                          className={`w-full py-3.5 rounded-xl font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                            !autoFilledCustomer || autoFilledCustomer.status === 'DITANGGUHKAN'
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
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

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  </script>
</body>
</html>
```