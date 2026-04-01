import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { 
  ShoppingCart, 
  Scan, 
  CheckCircle2, 
  Receipt, 
  Plus, 
  Minus, 
  Trash2, 
  IndianRupee,
  ChevronRight,
  ArrowLeft,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, AppState } from './types';
import { findProductByBarcode } from './data/products';

export default function App() {
  const [state, setState] = useState<AppState>('SCANNING');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastScanned, setLastScanned] = useState<Product | null>(null);
  const [isScanning, setIsScanning] = useState(true);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (state === 'SCANNING' && isScanning) {
      const scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scanner.render(onScanSuccess, onScanFailure);
      scannerRef.current = scanner;

      return () => {
        if (scannerRef.current) {
          scannerRef.current.clear().catch(error => {
            console.error("Failed to clear scanner", error);
          });
        }
      };
    }
  }, [state, isScanning]);

  function onScanSuccess(decodedText: string) {
    const product = findProductByBarcode(decodedText);
    if (product) {
      addToCart(product);
      setLastScanned(product);
      // Pause scanning briefly to show feedback
      setIsScanning(false);
      setTimeout(() => setIsScanning(true), 2000);
    } else {
      console.warn("Product not found for barcode:", decodedText);
    }
  }

  function onScanFailure(error: any) {
    // Quietly handle scan failures (usually just "no QR code found in frame")
  }

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handlePaymentDone = () => {
    setState('RECEIPT');
  };

  const resetApp = () => {
    setCart([]);
    setState('SCANNING');
    setLastScanned(null);
  };

  // UPI Payment Link Construction
  // Format: upi://pay?pa=VPA&pn=NAME&am=AMOUNT&cu=CURRENCY
  const upiLink = `upi://pay?pa=merchant@upi&pn=QuickScanStore&am=${totalAmount}&cu=INR`;

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans selection:bg-orange-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
            <Scan size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">QuickScan</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1.5">
            <ShoppingCart size={16} className="text-gray-500" />
            <span className="text-sm font-semibold">{cart.length}</span>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-32">
        <AnimatePresence mode="wait">
          {state === 'SCANNING' && (
            <motion.div 
              key="scanning"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="font-semibold flex items-center gap-2">
                    <Scan size={18} className="text-orange-500" />
                    Scan Product Barcode
                  </h2>
                </div>
                <div id="reader" className="w-full aspect-square bg-black"></div>
                <div className="p-4 bg-orange-50 text-orange-800 text-xs text-center">
                  Position the barcode within the frame to scan
                </div>
              </div>

              {lastScanned && !isScanning && (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-green-700 font-medium uppercase tracking-wider">Added to cart</p>
                    <p className="font-bold text-green-900">{lastScanned.name}</p>
                  </div>
                  <p className="font-bold text-green-900">₹{lastScanned.price}</p>
                </motion.div>
              )}

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest px-1">Current Cart</h3>
                {cart.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-300">
                    <Package size={40} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500 text-sm">Your cart is empty.<br/>Start scanning products!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div key={item.id} className="bg-white rounded-xl p-3 flex items-center gap-3 border border-gray-200 shadow-sm">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                          <Package size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">₹{item.price} each</p>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-6 h-6 flex items-center justify-center hover:bg-white rounded transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-6 h-6 flex items-center justify-center hover:bg-white rounded transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-300 hover:text-red-500 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {state === 'PAYMENT' && (
            <motion.div 
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 text-center"
            >
              <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setState('SCANNING')} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <h2 className="text-xl font-bold">Payment</h2>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 space-y-6">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Total Amount to Pay</p>
                  <p className="text-4xl font-black text-orange-500 flex items-center justify-center gap-1">
                    <IndianRupee size={32} />
                    {totalAmount}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-2xl border-2 border-orange-100 inline-block mx-auto">
                  <QRCodeSVG value={upiLink} size={200} />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-bold text-gray-800">Scan QR to pay via UPI</p>
                  <p className="text-xs text-gray-400">Supports GPay, PhonePe, Paytm & more</p>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <button 
                    onClick={handlePaymentDone}
                    className="w-full bg-black text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all active:scale-95"
                  >
                    Payment Done
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {state === 'RECEIPT' && (
            <motion.div 
              key="receipt"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2 mb-8">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto shadow-lg shadow-green-200">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="text-2xl font-black">Payment Successful!</h2>
                <p className="text-gray-500">Thank you for shopping with us.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order Receipt</span>
                  <span className="text-xs font-mono text-gray-400">#{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                </div>
                <div className="p-6 space-y-4">
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <div className="flex gap-2">
                          <span className="text-gray-400 font-mono">{item.quantity}x</span>
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <span className="font-bold">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="pt-4 border-t border-dashed border-gray-200 space-y-2">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Subtotal</span>
                      <span>₹{totalAmount}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Tax (0%)</span>
                      <span>₹0</span>
                    </div>
                    <div className="flex justify-between text-lg font-black pt-2">
                      <span>Total Paid</span>
                      <span className="text-orange-500">₹{totalAmount}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 text-center">
                  <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">Digital Receipt • {new Date().toLocaleString()}</p>
                </div>
              </div>

              <button 
                onClick={resetApp}
                className="w-full bg-white border-2 border-black text-black py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all active:scale-95"
              >
                Start New Session
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Action Bar */}
      {state === 'SCANNING' && cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-gray-200 z-40">
          <div className="max-w-md mx-auto flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Amount</p>
              <p className="text-2xl font-black flex items-center gap-0.5">
                <IndianRupee size={20} />
                {totalAmount}
              </p>
            </div>
            <button 
              onClick={() => setState('PAYMENT')}
              className="flex-1 bg-orange-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all active:scale-95"
            >
              Done Scanning
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

