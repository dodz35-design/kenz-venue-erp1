import { Layout } from './components/Layout';
import { ModalHost } from './components/ModalHost';
import { ContractPrint } from './components/Contract';
import { useRoute } from './lib/router';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import Customers from './pages/Customers';
import Vendors from './pages/Vendors';
import Purchases from './pages/Purchases';
import Inventory from './pages/Inventory';
import Halls from './pages/Halls';
import { CashFlow, Profitability, EventProfit, EventCost, Adjustments, IncomeStatement } from './pages/Finance';

const PAGES: Record<string, () => JSX.Element> = {
  dashboard: Dashboard,
  bookings: Bookings,
  halls: Halls,
  customers: Customers,
  vendors: Vendors,
  purchases: Purchases,
  inventory: Inventory,
  cashflow: CashFlow,
  profitability: Profitability,
  'event-profit': EventProfit,
  'event-cost': EventCost,
  adjustments: Adjustments,
  income: IncomeStatement,
};

export default function App() {
  const route = useRoute();
  const Page = PAGES[route] ?? Dashboard;
  return (
    <>
      <Layout route={PAGES[route] ? route : 'dashboard'}>
        <Page />
      </Layout>
      <ModalHost />
      <ContractPrint />
    </>
  );
}
