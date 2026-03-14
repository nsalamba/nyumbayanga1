import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Components
import { AppLayout } from "@/components/layout/AppLayout";
import NyumbaMate from "@/components/NyumbaMate";

// Pages
import Home from "@/pages/Home";
import Properties from "@/pages/Properties";
import PropertyDetail from "@/pages/PropertyDetail";
import Reels from "@/pages/Reels";
import Services from "@/pages/Services";
import HousingPlans from "@/pages/HousingPlans";
import Profile from "@/pages/Profile";
import MapExplorer from "@/pages/MapExplorer";
import Messages from "@/pages/Messages";
import ChatRoom from "@/pages/ChatRoom";
import Payments from "@/pages/Payments";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/properties" component={Properties} />
        <Route path="/properties/:id" component={PropertyDetail} />
        <Route path="/reels" component={Reels} />
        <Route path="/services" component={Services} />
        <Route path="/housing-plans" component={HousingPlans} />
        <Route path="/profile" component={Profile} />
        <Route path="/map" component={MapExplorer} />
        <Route path="/messages" component={Messages} />
        <Route path="/messages/:id" component={ChatRoom} />
        <Route path="/payments" component={Payments} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
          <NyumbaMate />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
