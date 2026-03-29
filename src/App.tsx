import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────
const WHATSAPP_NUMBER = "212600000000"; // Change to your WhatsApp number
const SHOP_ADDRESS = "123 Rue Mohammed V, Casablanca 20000, Maroc";
const SHOP_HOURS = "Lun–Sam: 08h00 – 20h00 | Dim: 09h00 – 14h00";
const SHOP_PHONE = "+212 6 00 00 00 00";

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT DATA
// ─────────────────────────────────────────────────────────────────────────────
export type Category =
  | "Moteur"
  | "Freinage"
  | "Transmission"
  | "Carrosserie"
  | "Électricité"
  | "Accessoires";

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  image: string;
  badge?: "Nouveau" | "Promo";
  description: string;
}

const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Filtre à huile",
    category: "Moteur",
    price: 85,
    image: "/images/products/filtre-huile.jpg",
    badge: "Promo",
    description: "Filtre à huile haute performance pour moteur moto. Filtration optimale, longue durée de vie.",
  },
  {
    id: 2,
    name: "Plaquettes de frein avant",
    category: "Freinage",
    price: 220,
    image: "/images/products/plaquettes-frein.jpg",
    badge: "Nouveau",
    description: "Plaquettes de frein avant haute performance. Friction optimale, résistance à la chaleur.",
  },
  {
    id: 3,
    name: "Chaîne de transmission 520",
    category: "Transmission",
    price: 350,
    image: "/images/products/chaine-transmission.jpg",
    description: "Chaîne 520 renforcée, traitement anti-usure. Compatible toutes motos 125–400cc.",
  },
  {
    id: 4,
    name: "Bougie d'allumage NGK",
    category: "Moteur",
    price: 65,
    image: "/images/products/filtre-huile.jpg",
    badge: "Promo",
    description: "Bougie NGK d'allumage haute performance. Démarrage facile, consommation réduite.",
  },
  {
    id: 5,
    name: "Rétroviseur universel",
    category: "Accessoires",
    price: 130,
    image: "/images/products/compteur-digital.jpg",
    badge: "Nouveau",
    description: "Rétroviseur universel chromé, angle de vision large. Fixation standard M10.",
  },
  {
    id: 6,
    name: "Poignée de guidon (paire)",
    category: "Accessoires",
    price: 95,
    image: "/images/products/plaquettes-frein.jpg",
    description: "Poignées de guidon antidérapantes, confort supérieur. Diamètre standard 22mm.",
  },
  {
    id: 7,
    name: "Levier d'embrayage",
    category: "Transmission",
    price: 110,
    image: "/images/products/chaine-transmission.jpg",
    badge: "Nouveau",
    description: "Levier d'embrayage réglable en aluminium CNC. Compatible Honda, Yamaha, Kawasaki.",
  },
  {
    id: 8,
    name: "Compteur digital",
    category: "Électricité",
    price: 480,
    image: "/images/products/compteur-digital.jpg",
    badge: "Nouveau",
    description: "Compteur digital multifonction LCD. Vitesse, kilométrage, horloge. Étanche IP67.",
  },
  {
    id: 9,
    name: "Klaxon 12V",
    category: "Électricité",
    price: 75,
    image: "/images/products/compteur-digital.jpg",
    badge: "Promo",
    description: "Klaxon 12V haute tonalité, double son. Résistant aux intempéries. Montage universel.",
  },
  {
    id: 10,
    name: "Amortisseur arrière",
    category: "Carrosserie",
    price: 650,
    image: "/images/products/amortisseur.jpg",
    description: "Amortisseur arrière sport réglable. Confort et performance. Garantie 12 mois.",
  },
  {
    id: 11,
    name: "Carburateur 26mm",
    category: "Moteur",
    price: 420,
    image: "/images/products/carburateur.jpg",
    badge: "Nouveau",
    description: "Carburateur 26mm haute performance. Débit d'air optimisé, faible consommation.",
  },
  {
    id: 12,
    name: "Câble d'accélérateur",
    category: "Transmission",
    price: 55,
    image: "/images/products/chaine-transmission.jpg",
    badge: "Promo",
    description: "Câble d'accélérateur universel 1m10. Acier inoxydable, gaine renforcée.",
  },
];

const CATEGORIES: Category[] = [
  "Moteur",
  "Freinage",
  "Transmission",
  "Carrosserie",
  "Électricité",
  "Accessoires",
];

// ─────────────────────────────────────────────────────────────────────────────
// CART CONTEXT
// ─────────────────────────────────────────────────────────────────────────────
interface CartItem {
  product: Product;
  qty: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (id: number) => void;
  updateQty: (id: number, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}

function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("motos-store-cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("motos-store-cart", JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== id));
  }, []);

  const updateQty = useCallback((id: number, qty: number) => {
    if (qty < 1) return;
    setItems((prev) =>
      prev.map((i) => (i.product.id === id ? { ...i, qty } : i))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const totalItems = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        totalItems,
        subtotal,
        isOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WHATSAPP HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function buildWhatsAppURL(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function buildOrderMessage(items: CartItem[], subtotal: number) {
  const lines = items
    .map((i) => `• ${i.product.name} x${i.qty} — ${i.product.price * i.qty} MAD`)
    .join("\n");
  return `Bonjour Motos Store,\n\nJe voudrais commander:\n${lines}\n\nTotal: ${subtotal} MAD\n\nMerci!`;
}

function buildProductMessage(product: Product) {
  return `Bonjour Motos Store,\n\nJe suis intéressé(e) par:\n• ${product.name} — ${product.price} MAD\n\nPouvez-vous me donner plus d'informations? Merci!`;
}

// ─────────────────────────────────────────────────────────────────────────────
// ICONS (inline SVG)
// ─────────────────────────────────────────────────────────────────────────────
const IconCart = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 10a4 4 0 01-8 0" />
  </svg>
);

const IconX = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
    <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
  </svg>
);

const IconMenu = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
    <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
    <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
  </svg>
);

const IconWhatsApp = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const IconTruck = () => (
  <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17H6a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v3" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h4l3 3v5h-7V7z" />
    <circle cx="7.5" cy="17.5" r="1.5" />
    <circle cx="17.5" cy="17.5" r="1.5" />
  </svg>
);

const IconShield = () => (
  <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
  </svg>
);

const IconStar = () => (
  <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <polygon strokeLinecap="round" strokeLinejoin="round" points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
  </svg>
);

const IconSearch = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" strokeLinecap="round" />
  </svg>
);

const IconPhone = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.27-.54a2 2 0 012.11.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
  </svg>
);

const IconMapPin = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconClock = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" />
    <polyline strokeLinecap="round" strokeLinejoin="round" points="12,6 12,12 16,14" />
  </svg>
);

const IconPlus = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <line x1="12" y1="5" x2="12" y2="19" strokeLinecap="round" />
    <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round" />
  </svg>
);

const IconMinus = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round" />
  </svg>
);

const IconTrash = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <polyline strokeLinecap="round" strokeLinejoin="round" points="3,6 5,6 21,6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 6l-1 14H6L5 6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 11v6M14 11v6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 6V4h6v2" />
  </svg>
);

const IconChevronRight = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline strokeLinecap="round" strokeLinejoin="round" points="9,18 15,12 9,6" />
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// LOGO
// ─────────────────────────────────────────────────────────────────────────────
function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const textSize = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  const iconSize = size === "lg" ? "w-10 h-10 text-base" : size === "sm" ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <div
        className={`${iconSize} rounded-lg bg-[#1A1A1A] border border-[#C9A84C] flex items-center justify-center font-playfair font-bold text-[#C9A84C] transition-all duration-200 group-hover:bg-[#C9A84C] group-hover:text-[#1A1A1A]`}
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        M
      </div>
      <span
        className={`${textSize} font-bold tracking-tight`}
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        <span className="text-[#1A1A1A]">Motos</span>{" "}
        <span className="text-[#C9A84C]">Store</span>
      </span>
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CART DRAWER
// ─────────────────────────────────────────────────────────────────────────────
function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotal } = useCart();

  const handleOrder = () => {
    if (items.length === 0) return;
    const msg = buildOrderMessage(items, subtotal);
    window.open(buildWhatsAppURL(msg), "_blank");
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 overlay ${isOpen ? "open" : ""}`}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[420px] bg-white z-50 flex flex-col shadow-2xl cart-drawer ${isOpen ? "open" : ""}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-[#1A1A1A]" style={{ fontFamily: "'Playfair Display', serif" }}>
            Mon Panier
          </h2>
          <button
            onClick={closeCart}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors text-[#6B6B6B]"
          >
            <IconX />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <div className="w-16 h-16 rounded-full bg-gray-50 border border-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] mb-4">
                <IconCart size={28} />
              </div>
              <p className="text-[#6B6B6B] font-medium">Votre panier est vide</p>
              <p className="text-sm text-gray-400 mt-1">Ajoutez des articles pour commencer</p>
              <button
                onClick={closeCart}
                className="mt-6 px-6 py-2.5 btn-gold rounded-lg text-sm"
              >
                Voir le catalogue
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#C9A84C]/30 transition-colors"
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' fill='%23f5f5f5'%3E%3Crect width='64' height='64' fill='%23f0f0f0'/%3E%3C/svg%3E";
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1A1A1A] truncate">{item.product.name}</p>
                  <p className="text-xs text-[#C9A84C] font-bold mt-0.5">{item.product.price} MAD</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQty(item.product.id, item.qty - 1)}
                      className="w-6 h-6 rounded-md border border-gray-200 flex items-center justify-center hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors"
                    >
                      <IconMinus size={12} />
                    </button>
                    <span className="text-sm font-semibold w-6 text-center">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.product.id, item.qty + 1)}
                      className="w-6 h-6 rounded-md border border-gray-200 flex items-center justify-center hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors"
                    >
                      <IconPlus size={12} />
                    </button>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="ml-auto text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <IconTrash size={15} />
                    </button>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-[#1A1A1A]">{item.product.price * item.qty} MAD</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-gray-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[#6B6B6B] font-medium">Sous-total</span>
              <span className="text-xl font-bold text-[#1A1A1A]">{subtotal} MAD</span>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent" />
            <button
              onClick={handleOrder}
              className="w-full whatsapp-btn flex items-center justify-center gap-3 py-3.5 rounded-xl font-bold text-base"
            >
              <IconWhatsApp size={22} />
              Commander via WhatsApp
            </button>
            <p className="text-xs text-center text-gray-400">
              Livraison et conditions confirmées via WhatsApp
            </p>
          </div>
        )}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────────────────────────────────────
function Navbar() {
  const { totalItems, openCart } = useCart();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const links = [
    { to: "/", label: "Accueil" },
    { to: "/catalogue", label: "Catalogue" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
          scrolled ? "bg-white/95 backdrop-blur-sm shadow-md" : "bg-white"
        }`}
        style={{ borderBottom: "1px solid rgba(201,168,76,0.15)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Logo />

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-8">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`nav-link text-sm py-1 ${
                    location.pathname === link.to ? "active" : ""
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <a
                href={buildWhatsAppURL("Bonjour Motos Store, j'ai besoin d'information.")}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg whatsapp-btn text-sm font-semibold"
              >
                <IconWhatsApp size={16} />
                <span className="hidden lg:inline">WhatsApp</span>
              </a>

              <button
                onClick={openCart}
                className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-50 transition-colors text-[#1A1A1A]"
              >
                <IconCart size={22} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#C9A84C] text-[#1A1A1A] text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-md">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Hamburger */}
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-50 transition-colors"
              >
                {menuOpen ? <IconX /> : <IconMenu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 pt-2 space-y-1">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? "bg-[#C9A84C]/10 text-[#C9A84C]"
                    : "text-[#1A1A1A] hover:bg-gray-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <a
              href={buildWhatsAppURL("Bonjour Motos Store, j'ai besoin d'information.")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-3 rounded-lg whatsapp-btn text-sm font-semibold mt-2"
            >
              <IconWhatsApp size={16} />
              Commander via WhatsApp
            </a>
          </div>
        )}
      </nav>
      {/* Spacer */}
      <div className="h-16" />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT CARD
// ─────────────────────────────────────────────────────────────────────────────
function ProductCard({ product, loading = false }: { product: Product; loading?: boolean }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleWhatsApp = () => {
    window.open(buildWhatsAppURL(buildProductMessage(product)), "_blank");
  };

  if (loading) {
    return (
      <div className="rounded-2xl overflow-hidden border border-gray-100 bg-white">
        <div className="skeleton h-52 w-full" />
        <div className="p-4 space-y-2">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-5 w-3/4 rounded" />
          <div className="skeleton h-4 w-16 rounded" />
          <div className="skeleton h-9 w-full rounded-lg mt-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="product-card rounded-2xl overflow-hidden border border-gray-100 bg-white gold-shadow group">
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gray-50">
        {!imgLoaded && <div className="skeleton absolute inset-0" />}
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setImgLoaded(true)}
          onError={(e) => {
            setImgLoaded(true);
            (e.currentTarget as HTMLImageElement).src =
              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect width='400' height='300' fill='%23f5f5f5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='14' fill='%23aaa'%3EImage%3C/text%3E%3C/svg%3E";
          }}
        />
        {/* Badge */}
        {product.badge && (
          <span
            className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full ${
              product.badge === "Nouveau"
                ? "bg-[#C9A84C] text-[#1A1A1A]"
                : "bg-[#1A1A1A] text-[#C9A84C]"
            }`}
          >
            {product.badge}
          </span>
        )}
        {/* Category */}
        <span className="absolute top-3 right-3 text-[10px] font-semibold px-2 py-1 rounded-full bg-white/90 text-[#6B6B6B] border border-gray-200">
          {product.category}
        </span>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-semibold text-[#1A1A1A] text-sm leading-snug mb-1 line-clamp-2" style={{ fontFamily: "'Inter', sans-serif" }}>
          {product.name}
        </h3>
        <p className="text-[#C9A84C] font-bold text-lg">{product.price} <span className="text-sm font-semibold">MAD</span></p>

        {/* Actions */}
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleAdd}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
              added
                ? "bg-green-500 text-white"
                : "btn-gold"
            }`}
          >
            {added ? "✓ Ajouté!" : "Ajouter au panier"}
          </button>
          <button
            onClick={handleWhatsApp}
            title="Commander via WhatsApp"
            className="w-9 h-9 whatsapp-btn rounded-lg flex items-center justify-center flex-shrink-0"
          >
            <IconWhatsApp size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FOOTER
// ─────────────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-[#1A1A1A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#C9A84C] flex items-center justify-center font-bold text-[#1A1A1A]" style={{ fontFamily: "'Playfair Display', serif" }}>
                M
              </div>
              <span className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                <span className="text-white">Motos</span>{" "}
                <span className="text-[#C9A84C]">Store</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              Votre spécialiste en pièces et accessoires moto au Maroc. Qualité garantie, livraison rapide, service professionnel.
            </p>
            <div className="mt-5">
              <a
                href={buildWhatsAppURL("Bonjour Motos Store, j'ai besoin d'information.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 whatsapp-btn rounded-lg text-sm font-semibold"
              >
                <IconWhatsApp size={18} />
                Contactez-nous
              </a>
            </div>
          </div>

          {/* Pages */}
          <div>
            <h4 className="text-[#C9A84C] font-semibold text-sm uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2.5">
              {[
                { to: "/", label: "Accueil" },
                { to: "/catalogue", label: "Catalogue" },
                { to: "/contact", label: "Contact" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-gray-400 hover:text-[#C9A84C] text-sm transition-colors flex items-center gap-1.5"
                  >
                    <IconChevronRight size={12} />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[#C9A84C] font-semibold text-sm uppercase tracking-wider mb-4">Infos</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-gray-400 text-sm">
                <IconMapPin size={15} />
                <span className="leading-relaxed">{SHOP_ADDRESS}</span>
              </li>
              <li className="flex items-center gap-2 text-gray-400 text-sm">
                <IconPhone size={15} />
                <a href={`tel:${SHOP_PHONE}`} className="hover:text-[#C9A84C] transition-colors">{SHOP_PHONE}</a>
              </li>
              <li className="flex items-center gap-2 text-gray-400 text-sm">
                <IconClock size={15} />
                <span>Lun–Sam 08h–20h</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">© 2025 Motos Store — Maroc. Tous droits réservés.</p>
          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] inline-block" />
            Pièces Originales &nbsp;·&nbsp; Garantie Qualité &nbsp;·&nbsp; Livraison Rapide
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HOME PAGE
// ─────────────────────────────────────────────────────────────────────────────
function HomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  const featured = PRODUCTS.slice(0, 6);

  return (
    <div className="page-fade">
      {/* ── HERO ── */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A]">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-bg.jpg"
            alt="Motorcycle engine"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1A1A]/60 via-[#1A1A1A]/30 to-[#1A1A1A]" />
        </div>

        {/* Decorative gold line */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent -translate-y-24 pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C9A84C]/40 text-[#C9A84C] text-xs font-semibold uppercase tracking-widest mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] animate-pulse" />
            Casablanca, Maroc
          </div>

          <h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-5"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Pièces Moto de{" "}
            <em className="not-italic text-[#C9A84C]">Qualité Supérieure</em>
          </h1>

          <p
            className="text-lg sm:text-xl text-gray-300 mb-3 leading-relaxed"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Trouvez la bonne pièce pour votre moto — rapide, fiable, garanti.
          </p>

          {/* Arabic subtitle */}
          <p
            className="text-base sm:text-lg text-[#C9A84C]/80 mb-10 font-light"
            dir="rtl"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            قطع غيار أصلية لدراجتك النارية
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => navigate("/catalogue")}
              className="btn-gold px-10 py-4 rounded-xl text-base font-bold flex items-center gap-2.5 shadow-lg"
            >
              Voir le Catalogue
              <IconChevronRight size={18} />
            </button>
            <a
              href={buildWhatsAppURL("Bonjour Motos Store, je cherche une pièce pour ma moto.")}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-btn px-10 py-4 rounded-xl text-base font-bold flex items-center gap-2.5"
            >
              <IconWhatsApp size={20} />
              Commander Maintenant
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500">
          <span className="text-xs font-medium uppercase tracking-widest">Découvrir</span>
          <div className="w-px h-10 bg-gradient-to-b from-[#C9A84C]/60 to-transparent animate-pulse" />
        </div>
      </section>

      {/* ── FEATURES BAR ── */}
      <section className="py-14 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                icon: <IconTruck />,
                title: "Livraison Rapide",
                desc: "Partout au Maroc en 24–48h. Emballage sécurisé.",
              },
              {
                icon: <IconStar />,
                title: "Pièces Originales",
                desc: "Pièces authentiques de marques certifiées. 100% d'origine.",
              },
              {
                icon: <IconShield />,
                title: "Garantie Qualité",
                desc: "Garantie 12 mois sur toutes nos pièces. Retour facile.",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="flex flex-col items-center text-center p-8 rounded-2xl border border-gray-100 hover:border-[#C9A84C]/40 transition-all duration-300 hover:shadow-lg group"
              >
                <div className="text-[#C9A84C] mb-4 group-hover:scale-110 transition-transform duration-200">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {feat.title}
                </h3>
                <p className="text-sm text-[#6B6B6B] leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section className="py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-[#C9A84C] text-xs font-bold uppercase tracking-widest">Sélection</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1A1A] mt-2 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
              Produits Vedettes
            </h2>
            <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <ProductCard key={i} product={PRODUCTS[0]} loading={true} />
                ))
              : featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => navigate("/catalogue")}
              className="btn-outline-gold px-10 py-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              Voir tout le catalogue
              <IconChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ── ABOUT TEASER ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <div className="relative">
              <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-2xl">
                <img
                  src="/images/about-workshop.jpg"
                  alt="Notre atelier"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='450'%3E%3Crect width='600' height='450' fill='%23f5f5f5'/%3E%3C/svg%3E";
                  }}
                />
              </div>
              {/* Floating stat */}
              <div className="absolute -bottom-5 -right-5 bg-[#1A1A1A] rounded-2xl p-5 shadow-xl border border-[#C9A84C]/30">
                <p className="text-[#C9A84C] text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>10+</p>
                <p className="text-white text-xs font-medium mt-0.5">Années d'expérience</p>
              </div>
              {/* Decorative corner */}
              <div className="absolute -top-4 -left-4 w-16 h-16 border-t-2 border-l-2 border-[#C9A84C] rounded-tl-xl" />
            </div>

            {/* Text */}
            <div>
              <span className="text-[#C9A84C] text-xs font-bold uppercase tracking-widest">À propos</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1A1A] mt-3 mb-5 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                L'expertise moto au service de votre passion
              </h2>
              <div className="w-12 h-0.5 bg-[#C9A84C] mb-6" />
              <p className="text-[#6B6B6B] leading-relaxed mb-5">
                Depuis plus de 10 ans, <strong className="text-[#1A1A1A]">Motos Store</strong> est la référence en matière de pièces et accessoires moto au Maroc. Notre équipe de mécaniciens professionnels sélectionne rigoureusement chaque produit pour vous garantir qualité et fiabilité.
              </p>
              <p className="text-[#6B6B6B] leading-relaxed mb-8">
                Que vous cherchiez des pièces de moteur, de freinage ou des accessoires, notre catalogue complet vous offre les meilleures marques du marché, avec une garantie qualité sur tous nos produits.
              </p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { num: "500+", label: "Produits" },
                  { num: "1000+", label: "Clients satisfaits" },
                  { num: "48h", label: "Livraison" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <p className="text-[#C9A84C] text-xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>{stat.num}</p>
                    <p className="text-[#6B6B6B] text-xs mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/contact"
                className="btn-gold px-8 py-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
              >
                Nous contacter
                <IconChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── BANNER CTA ── */}
      <section className="py-16 bg-[#1A1A1A] relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-[#C9A84C] blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-[#C9A84C] blur-3xl" />
        </div>
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Besoin d'une pièce spécifique?
          </h2>
          <p className="text-gray-400 mb-8">
            Contactez-nous directement sur WhatsApp et notre équipe vous répondra en quelques minutes.
          </p>
          <a
            href={buildWhatsAppURL("Bonjour Motos Store, j'ai besoin d'une pièce spécifique pour ma moto.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-10 py-4 whatsapp-btn rounded-xl text-base font-bold"
          >
            <IconWhatsApp size={22} />
            Discuter sur WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CATALOGUE PAGE
// ─────────────────────────────────────────────────────────────────────────────
function CataloguePage() {
  const [activeCategory, setActiveCategory] = useState<"Tous" | Category>("Tous");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === "Tous" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="page-fade min-h-screen bg-gray-50/40">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[#C9A84C] text-xs font-bold uppercase tracking-widest">Boutique</span>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#1A1A1A] mt-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                Catalogue Complet
              </h1>
              <p className="text-[#6B6B6B] text-sm mt-1">
                {filtered.length} produit{filtered.length !== 1 ? "s" : ""} disponible{filtered.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6B6B]">
                <IconSearch size={17} />
              </span>
              <input
                type="text"
                placeholder="Rechercher une pièce..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]/30 bg-white transition-all"
              />
            </div>
          </div>

          {/* Category tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {(["Tous", ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat as "Tous" | Category)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                  activeCategory === cat
                    ? "bg-[#C9A84C] text-[#1A1A1A] border-[#C9A84C] shadow-md"
                    : "bg-white text-[#6B6B6B] border-gray-200 hover:border-[#C9A84C]/50 hover:text-[#C9A84C]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {filtered.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-[#C9A84C] mb-4">
              <IconSearch size={28} />
            </div>
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">Aucun produit trouvé</h3>
            <p className="text-[#6B6B6B] text-sm">Essayez une autre recherche ou catégorie.</p>
            <button
              onClick={() => { setSearch(""); setActiveCategory("Tous"); }}
              className="mt-6 btn-gold px-6 py-2.5 rounded-lg text-sm"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading
              ? Array.from({ length: 12 }).map((_, i) => (
                  <ProductCard key={i} product={PRODUCTS[0]} loading={true} />
                ))
              : filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTACT PAGE
// ─────────────────────────────────────────────────────────────────────────────
function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = `Bonjour Motos Store,\n\nNom: ${form.name}\nTéléphone: ${form.phone}\n\nMessage:\n${form.message}`;
    window.open(buildWhatsAppURL(msg), "_blank");
    setSent(true);
    setForm({ name: "", phone: "", message: "" });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="page-fade min-h-screen">
      {/* Page Header */}
      <div className="bg-[#1A1A1A] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-[#C9A84C] text-xs font-bold uppercase tracking-widest">Contact</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            Nous Contacter
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Notre équipe est disponible pour répondre à toutes vos questions sur nos pièces et accessoires moto.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">

            {/* WhatsApp CTA */}
            <div className="rounded-2xl overflow-hidden border-2 border-[#25D366]/30 bg-gradient-to-br from-[#1A1A1A] to-[#2a2a2a] p-8 text-center shadow-xl">
              <div className="w-16 h-16 rounded-full bg-[#25D366]/10 border border-[#25D366]/30 flex items-center justify-center mx-auto mb-4 text-[#25D366]">
                <IconWhatsApp size={32} />
              </div>
              <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                Commandez via WhatsApp
              </h2>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Réponse rapide garantie. Parlez directement à notre équipe pour toute commande ou question.
              </p>
              <a
                href={buildWhatsAppURL("Bonjour Motos Store, je voudrais passer une commande.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-3 py-4 whatsapp-btn rounded-xl text-base font-bold"
              >
                <IconWhatsApp size={22} />
                Ouvrir WhatsApp
              </a>
              <p className="text-gray-500 text-xs mt-3">Disponible 7j/7 · Réponse en moins de 30 min</p>
            </div>

            {/* Shop info */}
            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm space-y-5">
              <h3 className="text-xl font-bold text-[#1A1A1A]" style={{ fontFamily: "'Playfair Display', serif" }}>
                Informations
              </h3>
              <div className="h-px bg-gradient-to-r from-[#C9A84C]/30 to-transparent" />

              <div className="space-y-4">
                {[
                  { icon: <IconMapPin size={18} />, label: "Adresse", value: SHOP_ADDRESS },
                  { icon: <IconPhone size={18} />, label: "Téléphone", value: SHOP_PHONE },
                  { icon: <IconClock size={18} />, label: "Horaires", value: SHOP_HOURS },
                ].map((item) => (
                  <div key={item.label} className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#C9A84C]/10 flex items-center justify-center text-[#C9A84C] flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-0.5">{item.label}</p>
                      <p className="text-sm text-[#1A1A1A] leading-relaxed">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-3 space-y-8">
            {/* Contact form */}
            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
              <h3 className="text-2xl font-bold text-[#1A1A1A] mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                Envoyer un message
              </h3>

              {sent && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                  <span className="text-green-500 text-xl">✓</span>
                  <p className="text-green-700 text-sm font-medium">Message envoyé via WhatsApp! Nous vous répondrons rapidement.</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-2">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Votre nom"
                      className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]/30 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-2">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="+212 6 XX XX XX XX"
                      className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]/30 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-2">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Décrivez votre besoin, la pièce recherchée, votre modèle de moto..."
                    className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]/30 resize-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full whatsapp-btn flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-base"
                >
                  <IconWhatsApp size={20} />
                  Envoyer via WhatsApp
                </button>
                <p className="text-xs text-center text-gray-400">
                  En soumettant ce formulaire, vous serez redirigé(e) vers WhatsApp.
                </p>
              </form>
            </div>

            {/* Map placeholder */}
            <div className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="bg-gray-100 h-64 flex items-center justify-center relative">
                {/* Styled map placeholder */}
                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-100">
                  {/* Grid lines for map effect */}
                  {[...Array(8)].map((_, i) => (
                    <div key={`h${i}`} className="absolute left-0 right-0 border-b border-gray-200/60" style={{ top: `${i * 12.5}%` }} />
                  ))}
                  {[...Array(12)].map((_, i) => (
                    <div key={`v${i}`} className="absolute top-0 bottom-0 border-r border-gray-200/60" style={{ left: `${i * 8.33}%` }} />
                  ))}
                </div>
                <div className="relative z-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#C9A84C] flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <IconMapPin size={22} />
                  </div>
                  <p className="font-semibold text-[#1A1A1A] text-sm">Motos Store</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">{SHOP_ADDRESS}</p>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(SHOP_ADDRESS)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A84C] hover:underline"
                  >
                    Voir sur Google Maps
                    <IconChevronRight size={12} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCROLL TO TOP ON ROUTE CHANGE
// ─────────────────────────────────────────────────────────────────────────────
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <HashRouter>
      <CartProvider>
        <div className="min-h-screen flex flex-col">
          <ScrollToTop />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogue" element={<CataloguePage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
        </div>
      </CartProvider>
    </HashRouter>
  );
}
