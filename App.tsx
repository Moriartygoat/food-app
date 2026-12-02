import React, { useEffect, useState } from 'react';
import { View, Text, StatusBar } from 'react-native';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';

import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import ForgotScreen from './src/screens/ForgotScreen';
import VerifyScreen from './src/screens/VerifyScreen';
import HomeScreen from './src/screens/HomeScreen';
import FoodsScreen from './src/screens/FoodsScreen';
import SearchScreen from './src/screens/SearchScreen';
import DetailsScreen from './src/screens/DetailsScreen';
import CartScreen from './src/screens/CartScreen';
import CouponScreen from './src/screens/CouponScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PersonalInfoScreen from './src/screens/PersonalInfoScreen';
import MyOrdersScreen from './src/screens/MyOrdersScreen';
import SuccessScreen from './src/screens/SuccessScreen';
import AddressesScreen from './src/screens/AddressesScreen';
import AddressFormScreen from './src/screens/AddressFormScreen';
import FavouritesScreen from './src/screens/FavouritesScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import FaqScreen from './src/screens/FaqScreen';
import ReviewsScreen from './src/screens/ReviewsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TrackScreen from './src/screens/TrackScreen';
import Header from './src/components/Header';
import FoodBackground from './src/components/FoodBackground';
import { foods } from './src/data';
import type { Food } from './src/data';
import { foodPhotoKey } from './src/foodImages';
import { Item, Address } from './src/types';
import { C, common } from './src/theme';
import { DATABASE_NAME, migrateDb } from './src/db/database';
import { MenuProvider } from './src/db/menu';
import * as store from './src/db/repositories';
import type { Coupon, OrderView } from './src/db/repositories';

const DARK_SCREENS = ['login', 'signup', 'forgot', 'verify', 'cart'];
// экраны без общего фона (у foods свой фон внутри, на карте фон мешает)
const NO_BG_SCREENS = ['splash', 'onboarding', 'addressForm', 'foods'];

// у каждого экрана свой цвет фона
const SCREEN_THEME: Record<string, string> = {
  home: 'default',
  search: 'Chicken',
  profile: 'Donut',
  personal: 'Dessert',
  orders: 'Burger',
  favourites: 'Pizza',
  notifications: 'Drinks',
  addresses: 'Sandwich',
  payment: 'Hot Dog',
  faqs: 'Tacos',
  reviews: 'Fries',
  settings: 'Pasta',
  track: 'Shawarma',
  success: 'Donut',
};

export default function App() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDb}>
      <MenuProvider>
        <Root />
      </MenuProvider>
    </SQLiteProvider>
  );
}

function Root() {
  const db = useSQLiteContext();
  const [stack, setStack] = useState<string[]>(['splash']);
  const [selected, setSelected] = useState<Food>(foods[0]);
  const [toast, setToast] = useState('');
  const [favs, setFavs] = useState<number[]>([]);
  const [editing, setEditing] = useState<Address | null>(null);
  const [selectedAddr, setSelectedAddr] = useState<number | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [ready, setReady] = useState(false);

  // Первичная загрузка пользовательских данных из SQLite.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [favIds, addrList, cart, orderList] = await Promise.all([
          store.getFavoriteIds(db),
          store.getAddresses(db),
          store.getCartItems(db),
          store.getOrders(db),
        ]);
        if (!alive) return;
        setFavs(favIds);
        setAddresses(addrList);
        setItems(cart);
        setOrders(orderList);
        setSelectedAddr(addrList.find((a) => a.selected)?.id ?? addrList[0]?.id ?? null);
      } catch (e) {
        console.warn('Failed to load user data from SQLite', e);
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [db]);

  // Любое изменение корзины сохраняем в БД.
  useEffect(() => {
    if (!ready) return;
    store.replaceCart(db, items).catch((e) => console.warn('Failed to persist cart', e));
  }, [items, ready, db]);

  const screen = stack[stack.length - 1];
  const go = (n: string) => setStack([...stack, n]);
  const back = () => setStack(stack.length > 1 ? stack.slice(0, -1) : stack);
  const reset = (n: string) => setStack([n]);
  const nav = { go, back, reset };
  const openFood = (f: Food) => { setSelected(f); go('details'); };
  const cartCount = items.reduce((sum, it) => sum + it.qty, 0);

  const cartTotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const discount = coupon ? store.calculateDiscount(coupon, cartTotal) : 0;
  const totalAfter = Math.max(0, Math.round((cartTotal - discount) * 100) / 100);
  // Демо-заказы из сида не считаются первым заказом пользователя.
  const isFirstOrder = orders.every((o) => o.isDemo);

  const toggleFav = (id: number) => {
    const isFav = favs.includes(id);
    setFavs((p) => (isFav ? p.filter((x) => x !== id) : [...p, id]));
    (isFav ? store.removeFavorite(db, id) : store.addFavorite(db, id)).catch((e) =>
      console.warn('Failed to persist favourite', e)
    );
  };

  const saveAddress = (a: Address) => {
    setAddresses((p) => (p.some((x) => x.id === a.id) ? p.map((x) => (x.id === a.id ? a : x)) : [...p, a]));
    setSelectedAddr(a.id);
    back();
    (async () => {
      try {
        await store.upsertAddress(db, a);
        await store.setSelectedAddress(db, a.id);
        setAddresses(await store.getAddresses(db));
      } catch (e) {
        console.warn('Failed to persist address', e);
      }
    })();
  };

  const deleteAddress = (id: number) => {
    setAddresses((p) => p.filter((x) => x.id !== id));
    (async () => {
      try {
        await store.deleteAddress(db, id);
        const list = await store.getAddresses(db);
        setAddresses(list);
        setSelectedAddr((cur) => (cur === id ? list.find((x) => x.selected)?.id ?? list[0]?.id ?? null : cur));
      } catch (e) {
        console.warn('Failed to delete address', e);
      }
    })();
  };

  const addItem = (it: Item) =>
    setItems((prev) => {
      const k = prev.findIndex((p) => p.name === it.name && p.price === it.price);
      if (k === -1) return [...prev, it];
      return prev.map((p, j) => (j === k ? { ...p, qty: p.qty + it.qty } : p));
    });

  const addFood = (f: Food) => {
    addItem({ name: f.name, price: f.price, qty: 1, e: f.e, photo: foodPhotoKey(f.id) });
    setToast(f.name + ' added to cart');
    setTimeout(() => setToast(''), 1500);
  };

  const placeOrder = async () => {
    if (!items.length) return;
    const deliveryAddr = addresses.find((x) => x.id === selectedAddr) ?? null;
    try {
      await store.createOrder(db, items, deliveryAddr?.text ?? '', discount);
      if (coupon && discount > 0) await store.redeemCoupon(db, coupon.id);
      setOrders(await store.getOrders(db));
      setCoupon(null);
    } catch (e) {
      console.warn('Failed to place order', e);
    }
    setItems([]);
    go('success');
  };

  const cancelOrder = async (id: number) => {
    try {
      await store.cancelOrder(db, id);
      setOrders(await store.getOrders(db));
    } catch (e) {
      console.warn('Failed to cancel order', e);
    }
  };

  const deliveryAddr = addresses.find((x) => x.id === selectedAddr) ?? null;
  const deliveryCoords =
    deliveryAddr && deliveryAddr.lat != null && deliveryAddr.lng != null
      ? { lat: deliveryAddr.lat, lng: deliveryAddr.lng }
      : null;

  let view: React.ReactNode = null;
  switch (screen) {
    case 'splash': view = <SplashScreen onFinish={() => reset('onboarding')} />; break;
    case 'onboarding': view = <OnboardingScreen onDone={() => reset('login')} />; break;
    case 'login': view = <LoginScreen {...nav} />; break;
    case 'signup': view = <SignUpScreen {...nav} />; break;
    case 'forgot': view = <ForgotScreen {...nav} />; break;
    case 'verify': view = <VerifyScreen {...nav} />; break;
    case 'home': view = <HomeScreen go={go} cartCount={cartCount} onFood={openFood} onAdd={addFood} favs={favs} onFav={toggleFav} />; break;
    case 'foods': view = <FoodsScreen back={back} go={go} onFood={openFood} onAdd={addFood} favs={favs} onFav={toggleFav} />; break;
    case 'search': view = <SearchScreen back={back} go={go} onFood={openFood} />; break;
    case 'details':
      view = (
        <DetailsScreen
          back={back}
          food={selected}
          fav={favs.includes(selected.id)}
          onFav={() => toggleFav(selected.id)}
          onAdd={(it) => { addItem(it); go('cart'); }}
        />
      );
      break;
    case 'cart':
      view = (
        <CartScreen
          back={back}
          items={items}
          setItems={setItems}
          onPlace={placeOrder}
          address={deliveryAddr?.text ?? ''}
          coords={deliveryCoords}
          onEditAddress={() => go('addresses')}
          couponCode={coupon?.code}
          discount={discount}
          totalAfter={totalAfter}
          onPromo={() => go('coupons')}
        />
      );
      break;
    case 'coupons':
      view = (
        <CouponScreen
          back={back}
          total={cartTotal}
          isFirstOrder={isFirstOrder}
          appliedCode={coupon?.code}
          onConfirm={setCoupon}
        />
      );
      break;
    case 'profile': view = <ProfileScreen {...nav} />; break;
    case 'personal': view = <PersonalInfoScreen back={back} />; break;
    case 'orders': view = <MyOrdersScreen {...nav} orders={orders} onCancel={cancelOrder} />; break;
    case 'success':
      view = <SuccessScreen onTrack={() => setStack(['home', 'orders'])} onHome={() => reset('home')} />;
      break;
    case 'addresses':
      view = (
        <AddressesScreen
          back={back}
          addresses={addresses}
          selectedId={selectedAddr}
          onSelect={(id) => {
            setSelectedAddr(id);
            store.setSelectedAddress(db, id).catch((e) => console.warn('Failed to select address', e));
          }}
          onEdit={(a) => { setEditing(a); go('addressForm'); }}
          onAddNew={() => { setEditing(null); go('addressForm'); }}
          onDelete={deleteAddress}
        />
      );
      break;
    case 'addressForm': view = <AddressFormScreen back={back} initial={editing} onSave={saveAddress} />; break;
    case 'favourites': view = <FavouritesScreen back={back} favs={favs} onFood={openFood} onToggle={toggleFav} />; break;
    case 'notifications': view = <NotificationsScreen back={back} />; break;
    case 'payment': view = <PaymentScreen back={back} />; break;
    case 'faqs': view = <FaqScreen back={back} />; break;
    case 'reviews': view = <ReviewsScreen back={back} />; break;
    case 'settings': view = <SettingsScreen back={back} />; break;
    case 'track': view = <TrackScreen back={back} address={deliveryAddr?.text ?? ''} coords={deliveryCoords} />; break;
    default:
      view = (
        <View style={{ flex: 1, backgroundColor: C.white }}>
          <Header title={screen} onBack={back} />
          <View style={common.center}>
            <Text style={{ fontSize: 48 }}>🚧</Text>
            <Text style={common.small}>This screen is coming soon</Text>
          </View>
        </View>
      );
  }

  const showBg = !DARK_SCREENS.includes(screen) && !NO_BG_SCREENS.includes(screen);
  const bgTheme = screen === 'details' ? selected.cat : SCREEN_THEME[screen] ?? 'default';

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle={DARK_SCREENS.includes(screen) ? 'light-content' : 'dark-content'} />
      {view}
      {showBg && <FoodBackground theme={bgTheme} />}
      {toast !== '' && (
        <View style={{ position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: C.navy, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24 }}>
          <Text style={{ color: C.white }}>{toast}</Text>
        </View>
      )}
    </View>
  );
}
