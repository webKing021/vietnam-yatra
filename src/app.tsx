import type { ComponentChildren } from 'preact';
import { useEffect, useMemo } from 'preact/hooks';
import { LocationProvider, Route, Router, useLocation } from 'preact-iso';
import { TabBar } from './components/TabBar';
import { BlockingScreen } from './screens/BlockingForm';
import { CardView } from './screens/CardView';
import { ContactsScreen } from './screens/ContactsForm';
import { Food, FoodDishes, FoodOwn, FoodPlaces, FoodWords } from './screens/Food';
import { Help, HelpDoctor, HelpHospital, HelpNumbers } from './screens/Help';
import { Manage } from './screens/Manage';
import { Medicines } from './screens/Medicines';
import { MedicinesScreen } from './screens/MedicinesForm';
import { Money } from './screens/Money';
import { PlacesScreen } from './screens/PlacesForm';
import { PlanDayScreen, PlanDays } from './screens/PlanForm';
import { EraseScreen, OpenTripScreen, ShareTripScreen } from './screens/ShareTrip';
import { Show } from './screens/Show';
import { SpendLogScreen } from './screens/Spend';
import { SpendAdd, SpendEdit } from './screens/SpendForm';
import { Today } from './screens/Today';
import { EditTripScreen, NewTripScreen } from './screens/TripForm';
import { WalkBack } from './screens/WalkBack';
import { Welcome } from './screens/Welcome';
import { WhatIfGuide, WhatIfList } from './screens/WhatIf';
import { toApp, toSite } from './lib/base';
import { hasGuide, trip } from './lib/trip';
import { noteScreen } from './state/cards';
import { placeScreen } from './state/scroll';
import './state/trip';

function Shell() {
  const { path } = useLocation();
  const planned = trip.value !== undefined;
  const guide = hasGuide();
  // A card fills the whole phone, so nothing distracts the person reading it. So do the
  // spend log's forms.
  const showingCard = path.startsWith('/show/') || path.startsWith('/spend/');
  // A card's Back link returns to the screen it was opened from.
  useEffect(() => noteScreen(path), [path]);

  return (
    <div class="app">
      <main class="app__main">
        {planned || path.startsWith('/trip/') ? (
          <Router onRouteChange={placeScreen}>
            <Route path="/food/places" component={guide ? FoodPlaces : Today} />
            <Route path="/food/dishes" component={guide ? FoodDishes : Today} />
            <Route path="/food/words" component={guide ? FoodWords : Today} />
            <Route path="/food/own" component={guide ? FoodOwn : Today} />
            <Route path="/food" component={guide ? Food : Today} />
            <Route path="/show/walk" component={WalkBack} />
            <Route path="/show/:id" component={guide ? CardView : Today} />
            <Route path="/show" component={guide ? Show : Today} />
            <Route path="/money" component={Money} />
            <Route path="/spend/add" component={SpendAdd} />
            <Route path="/spend/edit/:id" component={SpendEdit} />
            <Route path="/spend" component={SpendLogScreen} />
            <Route path="/help/doctor" component={guide ? HelpDoctor : Today} />
            <Route path="/help/hospital" component={guide ? HelpHospital : Today} />
            <Route path="/help/medicines" component={Medicines} />
            <Route path="/help/numbers" component={HelpNumbers} />
            <Route path="/help/whatif/:id" component={WhatIfGuide} />
            <Route path="/help/whatif" component={WhatIfList} />
            <Route path="/help" component={Help} />
            <Route path="/trip/new" component={NewTripScreen} />
            <Route path="/trip/edit" component={EditTripScreen} />
            <Route path="/trip/share" component={ShareTripScreen} />
            <Route path="/trip/open" component={OpenTripScreen} />
            <Route path="/trip/erase" component={EraseScreen} />
            <Route path="/manage/contacts" component={ContactsScreen} />
            <Route path="/manage/places" component={PlacesScreen} />
            <Route path="/manage/blocking" component={BlockingScreen} />
            <Route path="/manage/medicines" component={MedicinesScreen} />
            <Route path="/manage/plan/:date" component={PlanDayScreen} />
            <Route path="/manage/plan" component={PlanDays} />
            <Route path="/manage" component={Manage} />
            <Route default component={Today} />
          </Router>
        ) : (
          <Welcome />
        )}
      </main>
      {!showingCard && planned && <TabBar />}
    </div>
  );
}

/** Gives every screen addresses that start at the app, wherever on a site it lives. */
function AppAddresses({ children }: { children: ComponentChildren }) {
  const site = useLocation();
  const app = useMemo(
    () => ({
      ...site,
      url: toApp(site.url),
      path: toApp(site.path),
      route: (url: string, replace?: boolean) => site.route(toSite(url), replace),
    }),
    [site],
  );
  return <LocationProvider.ctx.Provider value={app}>{children}</LocationProvider.ctx.Provider>;
}

export function App() {
  return (
    <LocationProvider>
      <AppAddresses>
        <Shell />
      </AppAddresses>
    </LocationProvider>
  );
}
