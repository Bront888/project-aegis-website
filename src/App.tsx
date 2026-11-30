import { Route, Routes } from 'react-router-dom';
import { Shell } from './layout/Shell';
import { GuestOnly, RequireAuth } from './auth/RequireAuth';
import { Home } from './pages/Home';
import { HowItWorks } from './pages/HowItWorks';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Account } from './pages/Account';
import { NotFound } from './pages/NotFound';
import { Shop } from './pages/Shop';
import { Cart } from './pages/Cart';
import { Orders } from './pages/Orders';
import { OrderDetail } from './pages/OrderDetail';
import { PaymentReturn } from './pages/PaymentReturn';
import { Waitlist } from './pages/Waitlist';
import { About } from './pages/About';
import { RequirePharmacist } from './pharmacy/RequirePharmacist';
import { PharmacyDashboard } from './pages/pharmacy/PharmacyDashboard';
import { PharmacyOrder } from './pages/pharmacy/PharmacyOrder';
import { RequireRider } from './rider/RequireRider';
import { RiderDashboard } from './pages/rider/RiderDashboard';
import { RiderDelivery } from './pages/rider/RiderDelivery';
import { PRELAUNCH } from './lib/config';

export function App() {
  if (PRELAUNCH) {
    return (
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Waitlist />} />
          <Route path="waitlist" element={<Waitlist />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    );
  }
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Home />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="shop" element={<Shop />} />
        <Route path="cart" element={<Cart />} />
        <Route path="waitlist" element={<Waitlist />} />
        <Route path="about" element={<About />} />
        <Route element={<GuestOnly />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="account" element={<Account />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="payment/return" element={<PaymentReturn />} />
        </Route>
        <Route element={<RequirePharmacist />}>
          <Route path="pharmacy" element={<PharmacyDashboard />} />
          <Route path="pharmacy/orders/:id" element={<PharmacyOrder />} />
        </Route>
        <Route element={<RequireRider />}>
          <Route path="rider" element={<RiderDashboard />} />
          <Route path="rider/deliveries/:id" element={<RiderDelivery />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
