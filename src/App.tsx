import { Navigate, Route, Routes } from "react-router-dom";
import GuestRoute from "./components/global/GuestRoute";
import MenuRoute from "./components/global/MenuRoute";
import ProtectedRoute from "./components/global/ProtectedRoute";
import CabangList from "./pages/cabang/list";
import CreateCabang from "./pages/cabang/create";
import UpdateCabang from "./pages/cabang/update";
import DetailCabang from "./components/cabang/CabangDetail";
import Dashboard from "./pages/dashboard";
import Kasir from "./pages/kasir/list";
import FeedbackList from "./pages/bantuan/list";
import Guide from "./pages/panduan";
import CustomerOrders from "./pages/order-customer/list";
import TransactionHistory from "./pages/riwayat-transaksi/list";
import { SHIFT_REPORT_PATH } from "./lib/menuAccess";
import CashierShiftHistory from "./pages/riwayat-transaksi/tutup-kasir";
import InventoryList from "./pages/inventory/list";
import ExpenseList from "./pages/pengeluaran/list";
import CategoryList from "./pages/data-master/category/list";
import CreatePromo from "./pages/data-master/event-promo/create";
import EventPromoList from "./pages/data-master/event-promo/list";
import UpdatePromo from "./pages/data-master/event-promo/update";
import PaymentMethodList from "./pages/data-master/payment-methods/list";
import RoleManagementList from "./pages/data-master/role-management/list";
import Home from "./pages/beranda";
import Login from "./pages/login";
import ProductList from "./pages/product/list";
import CreateProduct from "./pages/product/create";
import UpdateProduct from "./pages/product/update";
import Register from "./pages/register";
import ForgotPassword from "./pages/lupa-password";
import KaryawanList from "./pages/karyawan/list";
import AIConnect from "./pages/luma-ai/ai-connect";
import AIChat from "./pages/luma-ai/chat";
import LumaMcp from "./pages/luma-ai/luma-mcp";
import ConnectAI from "./pages/hubungkan-ai";
import { CONSENT_PATH } from "./lib/loginReturn";
import MarketingBrief from "./pages/pemasaran/brief";
import MarketingContent from "./pages/pemasaran/konten";
import AssetLibrary from "./pages/pemasaran/pustaka-aset";
import ContentCategories from "./pages/pemasaran/kategori-konten";
import MarketingAudience from "./pages/pemasaran/audiens";
import MarketingSchedule from "./pages/pemasaran/jadwal";
import SocialAccounts from "./pages/pemasaran/akun-sosial-media";
import CreateKaryawan from "./pages/karyawan/create";
import UpdateKaryawan from "./pages/karyawan/update";
import Profile from "./pages/profil";
import ApiDocs from "./pages/dokumentasi-api";
import CustomerMenu from "./pages/menu-pelanggan";
import CustomerOrder from "./pages/pesanan-pelanggan";
import PrivacyPolicy from "./pages/legal/kebijakan-privasi";
import TermsOfService from "./pages/legal/syarat-ketentuan";
import DataDeletion from "./pages/legal/hapus-data";
import {
  API_DOCS_PATH,
  CUSTOMER_MENU_PATH,
  CUSTOMER_ORDER_PATH,
  DATA_DELETION_PATH,
  PRIVACY_PATH,
  TERMS_PATH,
} from "./lib/publicPaths";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path={API_DOCS_PATH} element={<ApiDocs />} />
      <Route path={CUSTOMER_MENU_PATH} element={<CustomerMenu />} />
      <Route path={CUSTOMER_ORDER_PATH} element={<CustomerOrder />} />
      <Route path={PRIVACY_PATH} element={<PrivacyPolicy />} />
      <Route path={TERMS_PATH} element={<TermsOfService />} />
      <Route path={DATA_DELETION_PATH} element={<DataDeletion />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lupa-password" element={<ForgotPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path={CONSENT_PATH} element={<ConnectAI />} />
        <Route element={<MenuRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/kasir" element={<Kasir />} />
          <Route path="/order-customer" element={<CustomerOrders />} />
          <Route path="/panduan" element={<Guide />} />
          <Route path="/bantuan" element={<FeedbackList />} />
          <Route path="/riwayat-transaksi" element={<TransactionHistory />} />
          <Route path={SHIFT_REPORT_PATH} element={<CashierShiftHistory />} />
          <Route path="/karyawan" element={<KaryawanList />} />
          <Route path="/karyawan/create" element={<CreateKaryawan />} />
          <Route path="/karyawan/:id/update" element={<UpdateKaryawan />} />
          <Route path="/inventory" element={<InventoryList />} />
          <Route path="/pengeluaran" element={<ExpenseList />} />
          <Route path="/product" element={<ProductList />} />
          <Route path="/product/create" element={<CreateProduct />} />
          <Route path="/product/:id/update" element={<UpdateProduct />} />
          <Route path="/cabang" element={<CabangList />} />
          <Route path="/cabang/create" element={<CreateCabang />} />
          <Route path="/cabang/update/:id" element={<UpdateCabang />} />
          <Route path="/cabang/detail/:id" element={<DetailCabang />} />
          <Route
            path="/data-master/role-pengguna"
            element={<RoleManagementList />}
          />
          <Route path="/data-master/kategori" element={<CategoryList />} />
          <Route
            path="/data-master/metode-pembayaran"
            element={<PaymentMethodList />}
          />
          <Route path="/data-master/event-promo" element={<EventPromoList />} />
          <Route path="/luma-ai/ai-connect" element={<AIConnect />} />
          <Route path="/luma-ai/chat" element={<AIChat />} />
          <Route path="/luma-ai/mcp" element={<LumaMcp />} />
          {/* The old address, for bookmarks */}
          <Route path="/luma-ai/analis" element={<Navigate to="/luma-ai/chat" replace />} />
          <Route path="/pemasaran" element={<Navigate to="/pemasaran/brief" replace />} />
          <Route path="/pemasaran/brief" element={<MarketingBrief />} />
          <Route path="/pemasaran/konten" element={<MarketingContent />} />
          <Route path="/pemasaran/pustaka-aset" element={<AssetLibrary />} />
          <Route path="/pemasaran/kategori-konten" element={<ContentCategories />} />
          <Route path="/pemasaran/jadwal" element={<MarketingSchedule />} />
          <Route path="/pemasaran/audiens" element={<MarketingAudience />} />
          <Route path="/pemasaran/akun-sosial-media" element={<SocialAccounts />} />
          <Route
            path="/data-master/event-promo/create"
            element={<CreatePromo />}
          />
          <Route
            path="/data-master/event-promo/:id/update"
            element={<UpdatePromo />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
