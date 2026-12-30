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
import SupplierList from "./pages/data-master/supplier/list";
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
import ShopCatalogue from "./pages/toko/katalog";
import Cart from "./pages/toko/keranjang";
import BuyerHome from "./pages/toko/beranda";
import BuyerOrders from "./pages/toko/pesanan";
import BuyerOrder from "./pages/toko/detail-pesanan";
import BuyerAccount from "./pages/toko/akun";
import BuyerLogin from "./pages/toko/masuk";
import BuyerRegister from "./pages/toko/daftar";
import DeliveryNote from "./pages/surat-jalan";
import DocumentCheck from "./pages/cek";
import ReturnApproval from "./pages/persetujuan";
import SupplierOrder from "./pages/pesanan-supplier";
import SupplierPayment from "./pages/bukti-bayar";
import SupplierPromo from "./pages/promo-supplier";
import SupplierAgreementPage from "./pages/kesepakatan-supplier";
import SupplierDebitNote from "./pages/klaim-supplier";
import CustomerCreditNote from "./pages/credit-note";
import SalesInvoice from "./pages/tagihan";
import SalesOrders from "./pages/sales-order/list";
import Productions from "./pages/production/list";
import PurchaseOrders from "./pages/purchase-order/list";
import ReturnOrders from "./pages/return/list";
import DebitNotes from "./pages/debit-credit-note/list";
import Debts from "./pages/hutang-piutang/list";
import PrivacyPolicy from "./pages/legal/kebijakan-privasi";
import TermsOfService from "./pages/legal/syarat-ketentuan";
import DataDeletion from "./pages/legal/hapus-data";
import {
  API_DOCS_PATH,
  BUYER_ACCOUNT_PATH,
  BUYER_HOME_PATH,
  BUYER_LOGIN_PATH,
  BUYER_ORDER_PATH,
  BUYER_ORDERS_PATH,
  BUYER_REGISTER_PATH,
  CART_PATH,
  CUSTOMER_MENU_PATH,
  CUSTOMER_ORDER_PATH,
  DATA_DELETION_PATH,
  DOCUMENT_CHECK_PATH,
  PRIVACY_PATH,
  DELIVERY_NOTE_PATH,
  RETURN_APPROVAL_PATH,
  SALES_INVOICE_PATH,
  SUPPLIER_AGREEMENT_PATH,
  SUPPLIER_DEBIT_NOTE_PATH, CUSTOMER_CREDIT_PATH,
  SUPPLIER_ORDER_PATH,
  SUPPLIER_PAYMENT_PATH,
  SUPPLIER_PROMO_PATH,
  SHOP_PATH,
  TERMS_PATH,
} from "./lib/publicPaths";
import { useDetailParam } from "./hooks/useDetailParam";
import { tradePromoPath } from "./lib/notificationLink";
import { routeByLabel } from "./lib/menuAccess";

/** Promos moved into the menu of the debit notes; links that were sent before still open them */
function OldPromoRedirect() {
  const id = useDetailParam()[0]
  return <Navigate replace to={id ? tradePromoPath(id) : routeByLabel['Debit & Credit Note']} />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path={API_DOCS_PATH} element={<ApiDocs />} />
      <Route path={CUSTOMER_MENU_PATH} element={<CustomerMenu />} />
      <Route path={CUSTOMER_ORDER_PATH} element={<CustomerOrder />} />
      <Route path={DELIVERY_NOTE_PATH} element={<DeliveryNote />} />
      <Route path={RETURN_APPROVAL_PATH} element={<ReturnApproval />} />
      <Route path={DOCUMENT_CHECK_PATH} element={<DocumentCheck />} />
      <Route path={SUPPLIER_ORDER_PATH} element={<SupplierOrder />} />
      <Route path={SUPPLIER_PAYMENT_PATH} element={<SupplierPayment />} />
      <Route path={SUPPLIER_PROMO_PATH} element={<SupplierPromo />} />
      <Route path={SUPPLIER_AGREEMENT_PATH} element={<SupplierAgreementPage />} />
      <Route path={SUPPLIER_DEBIT_NOTE_PATH} element={<SupplierDebitNote />} />
      <Route path={CUSTOMER_CREDIT_PATH} element={<CustomerCreditNote />} />
      <Route path={SALES_INVOICE_PATH} element={<SalesInvoice />} />
      <Route path={SHOP_PATH} element={<ShopCatalogue />} />
      <Route path={CART_PATH} element={<Cart />} />
      <Route path={BUYER_LOGIN_PATH} element={<BuyerLogin />} />
      <Route path={BUYER_REGISTER_PATH} element={<BuyerRegister />} />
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
        <Route path={BUYER_HOME_PATH} element={<BuyerHome />} />
        <Route path={BUYER_ORDERS_PATH} element={<BuyerOrders />} />
        <Route path={BUYER_ORDER_PATH} element={<BuyerOrder />} />
        <Route path={BUYER_ACCOUNT_PATH} element={<BuyerAccount />} />
        <Route element={<MenuRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/kasir" element={<Kasir />} />
          <Route path="/order-customer" element={<CustomerOrders />} />
          <Route path="/sales-order" element={<SalesOrders />} />
          <Route path="/produksi" element={<Productions />} />
          <Route path="/purchase-order" element={<PurchaseOrders />} />
          <Route path="/return" element={<ReturnOrders />} />
          <Route path="/debit-credit-note" element={<DebitNotes />} />
          <Route path="/hutang-piutang" element={<Debts />} />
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
          <Route path="/data-master/promo-kesepakatan" element={<OldPromoRedirect />} />
          <Route path="/data-master/supplier" element={<SupplierList />} />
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
