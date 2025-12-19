import React, { useState, useEffect } from 'react';
import { ChevronLeft, Shield } from 'lucide-react';
import { getFirestore, doc, getDoc} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAssetUrl } from '../../utils/assetUrl';

interface PaymentScreenProps {
  onBack: () => void;
  onPaymentSuccess: (plan: "monthly" | "annual", planPayment: number) => void;
  selectedPlan: 'monthly' | 'annual';
}

interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  max_discount?: number;
  min_order_amount?: number;
  metadata?: { notes?: string };
}

const PaymentScreen: React.FC<PaymentScreenProps> = ({ onBack, onPaymentSuccess, selectedPlan }) => {
  const [couponCode, setCouponCode] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<'phonePe' | 'paytm' | 'googlePay' | null>(null);
  const [userData, setUserData] = useState<{ firstName: string; phoneNumber: string } | null>(null);
  const [couponReduction, setCouponReduction] = useState(0);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [showOffersPopup, setShowOffersPopup] = useState(false);
  const [isLoadingCoupons, setIsLoadingCoupons] = useState(false);
  const [hasFetchedCoupons, setHasFetchedCoupons] = useState(false);
  const planDetails = {
    monthly: { price: 1800, originalPrice: 2100, duration: '6 Month Plan' },
    annual: { price: 3000, originalPrice: 6000, duration: 'Annual Plan' }
  };
  const currentPlan = planDetails[selectedPlan];
  const displayPrice = currentPlan.price - couponReduction;

  const paymentMethods = [
    { id: 'phonePe' as const, name: 'PhonePe', image: getAssetUrl('images/Subscription Screen/PaybyUPI/icons8-phone-pe-48.png') },
    { id: 'paytm' as const, name: 'Paytm', image: getAssetUrl('images/Subscription Screen/PaybyUPI/icons8-paytm-48.png') },
    { id: 'googlePay' as const, name: 'GPay', image: getAssetUrl('images/Subscription Screen/PaybyUPI/icons8-google-pay-48.png') }
  ];

  const db = getFirestore();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;
    const fetchUserData = async () => {
      const userDocRef = doc(db, "users", currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        setUserData({ firstName: data.firstName, phoneNumber: data.phoneNumber });
      }
    };
    fetchUserData();
  }, [currentUser]);

  // Fetch coupons function
  const fetchCoupons = async () => {
    if (hasFetchedCoupons) return; // Don't fetch again if already fetched
    
    setIsLoadingCoupons(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/coupons/active`);
      if (response.ok) {
        const data = await response.json();
        setAvailableCoupons(data.coupons || []);
        setHasFetchedCoupons(true);
      } else {
        console.error("Failed to fetch coupons:", response.status);
      }
    } catch (error) {
      console.error("Error fetching coupons:", error);
    } finally {
      setIsLoadingCoupons(false);
    }
  };

  // Fetch coupons when popup opens
  const handleOpenOffersPopup = () => {
    setShowOffersPopup(true);
    if (!hasFetchedCoupons) {
      fetchCoupons();
    }
  };

  const handleCouponReductions = async () => {
    if (!couponCode.trim()) {
      alert("Please enter a coupon code.");
      return;
    }

    if (!currentUser) {
      alert("Please log in to apply coupons.");
      return;
    }

    setIsValidatingCoupon(true);
    try {
      const orderAmount = {"monthly": 1800, "annual": 3000}[selectedPlan];
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: couponCode.trim().toUpperCase(),
          orderAmount,
          userId: currentUser.uid
        })
      });

      const data = await response.json();

      if (response.ok && data.valid) {
        setCouponReduction(data.discount);
        setAppliedCoupon(couponCode.trim().toUpperCase());
      } else {
        alert(data.error || "Invalid coupon code");
        setCouponReduction(0);
        setAppliedCoupon(null);
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      alert("There was an error checking your coupon. Please try again.");
      setCouponReduction(0);
      setAppliedCoupon(null);
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleApplyCouponFromList = (code: string) => {
    setCouponCode(code);
    setShowOffersPopup(false); // Close popup when coupon is selected
  };

  const handlePayment = async () => {

    if (!selectedPayment) return;

    // Simulate payment
    /*
    setTimeout(() => {
      console.log("Simulated payment success");
      onPaymentSuccess(selectedPlan, {"monthly": 1800, "annual": 3000}[selectedPlan] - couponReduction);
    }, 1000);
    */
    if (!selectedPayment || !userData || !currentUser) return;

    try {
      console.log("API URL:", import.meta.env.VITE_API_URL);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          amount: currentPlan.price * 100,
          userId: currentUser.uid,
          couponCode: appliedCoupon || undefined
        }),
      });
      const orderData = await response.json();

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "SpeakGenie Premium",
        description: currentPlan.duration,
        order_id: orderData.id,
        theme: { color: "#22c55e" },
        prefill: {
          name: userData.firstName,
          contact: userData.phoneNumber
        },
        handler: async (razorpayResponse: any) => {
          console.log("Payment success:", razorpayResponse);
          /*
          if (currentUser) {
            const planDocRef = doc(db, "payment_plan", currentUser.uid);
            await setDoc(planDocRef, { plan: "premium", history: [] }, { merge: true });
            await updateDoc(planDocRef, {
              history: arrayUnion({
                amount: displayPrice,
                date: new Date().toISOString(),
                method: "Payment",
                plan_type: "Premium",
                status: "Active"
              })
            });
          }
          */
          onPaymentSuccess(selectedPlan, displayPrice);
        }

      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error(error);
      alert("Payment failed. Try again.");
    }

  };

  return (
    <div className="h-screen bg-white flex flex-col w-full">
      {/* Header with Title */}
      <div className="flex items-center px-4 py-4 bg-white" style={{ paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))' }}>
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
        <div className="flex-1 text-center pr-10">
          <h1 className="text-xl font-bold text-gray-900">Almost There!</h1>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-6">
        {/* Subtitle */}
        <div className="text-center mb-6">
          <p className="text-base font-semibold text-gray-900">Unlock premium and elevate<br />your English skills</p>
        </div>

        {/* Selected Plan */}
        <div className="relative mb-6">
          <div className="absolute -top-2 right-4 z-10">
            <div className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              Most Popular
            </div>
          </div>
          <div className="p-4 rounded-xl border-2 border-green-500 bg-white">
            <div className="flex justify-between items-center">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">{currentPlan.duration}</h4>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Monthly ₹{selectedPlan === 'annual' ? '250' : '300'}/-</p>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-400 line-through">₹{currentPlan.originalPrice}</span>
                    <span className="text-lg font-bold text-gray-900">₹{displayPrice}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coupon Code with Offers Button */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900">Apply Coupon Code</h3>
            <button
              onClick={handleOpenOffersPopup}
              className="flex items-center space-x-1 text-green-600 font-semibold text-sm hover:text-green-700 transition-colors"
            >
              <span>🎁 View Offers</span>
            </button>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Enter Coupon Code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
          </div>
        </div>
        {/* Apply Coupon Button */}
        <div className="mb-4">
          <button
            onClick={handleCouponReductions}
            disabled={isValidatingCoupon}
            className="w-full bg-green-500 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 rounded-xl text-sm font-medium transition-colors"
          >
            {isValidatingCoupon ? "Validating..." : "Apply Coupon"}
          </button>
        </div>

        {/* Coupon Applied Success Message */}
        {appliedCoupon && couponReduction > 0 && (
          <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-500 rounded-xl animate-fade-in">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">✓</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-green-800 mb-1">
                  {appliedCoupon} Applied!
                </p>
                <p className="text-lg font-bold text-green-600">
                  You saved ₹{couponReduction}
                </p>
              </div>
              <button
                onClick={() => {
                  setCouponReduction(0);
                  setAppliedCoupon(null);
                  setCouponCode('');
                }}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600"
              >
                <span className="text-xl">×</span>
              </button>
            </div>
          </div>
        )}

        {/* Offers Popup Modal */}
        {showOffersPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center" onClick={() => setShowOffersPopup(false)}>
            <div 
              className="bg-white rounded-t-3xl w-full max-h-[80vh] overflow-y-auto animate-slide-up"
              onClick={(e) => e.stopPropagation()}
              style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}
            >
              {/* Popup Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-3xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">🎁 Available Offers</h2>
                  <button
                    onClick={() => setShowOffersPopup(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <span className="text-gray-600 text-xl">×</span>
                  </button>
                </div>
                {isLoadingCoupons ? (
                  <p className="text-sm text-gray-600 mt-1">Loading offers...</p>
                ) : (
                  <p className="text-sm text-gray-600 mt-1">
                    {availableCoupons.length} {availableCoupons.length === 1 ? 'coupon' : 'coupons'} available
                  </p>
                )}
              </div>

              {/* Coupons List */}
              <div className="px-6 py-4 space-y-3">
                {isLoadingCoupons ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-600">Loading amazing offers...</p>
                  </div>
                ) : availableCoupons.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <span className="text-6xl mb-4">🎁</span>
                    <p className="text-gray-600 text-center">No offers available right now.<br />Check back soon!</p>
                  </div>
                ) : (
                  availableCoupons.map((coupon) => (
                    <div
                      key={coupon.code}
                      className={`border-2 rounded-2xl overflow-hidden transition-all ${
                        couponCode === coupon.code
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <div className="p-4">
                        {/* Coupon Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-lg font-bold text-green-600">{coupon.code}</span>
                              {couponCode === coupon.code && (
                                <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full">✓ Selected</span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-gray-900">
                              {coupon.type === 'percent'
                                ? `${coupon.value}% OFF`
                                : `₹${coupon.value} OFF`}
                            </p>
                          </div>
                          <div className="text-3xl">
                            {coupon.type === 'percent' ? '🎉' : '💰'}
                          </div>
                        </div>

                        {/* Coupon Details */}
                        <div className="space-y-1.5 mb-3">
                          {coupon.metadata?.notes && (
                            <p className="text-xs text-gray-600">{coupon.metadata.notes}</p>
                          )}
                          <div className="flex flex-wrap gap-2">
                            {coupon.type === 'percent' && coupon.max_discount && (
                              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                                Max discount: ₹{coupon.max_discount}
                              </span>
                            )}
                            {coupon.min_order_amount && (
                              <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-full">
                                Min order: ₹{coupon.min_order_amount}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Select Button */}
                        <button
                          onClick={() => handleApplyCouponFromList(coupon.code)}
                          className={`w-full py-2.5 rounded-xl font-medium text-sm transition-all ${
                            couponCode === coupon.code
                              ? 'bg-green-500 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {couponCode === coupon.code ? 'Selected' : 'Select Coupon'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Payment Methods */}
        <div className="mb-6 pb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Pay by UPI</h3>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="grid grid-cols-3 gap-4">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedPayment(method.id)}
                  className={`flex flex-col items-center space-y-2 p-3 rounded-lg transition-all ${
                    selectedPayment === method.id
                      ? 'bg-green-50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    selectedPayment === method.id ? 'bg-green-500' : 'bg-gray-100'
                  }`}>
                    <img src={method.image} alt={method.name} className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">{method.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Section */}
      <div className="bg-white border-t border-gray-100 px-6 py-4" style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}>
        {/* Payment Button */}
        <button
          onClick={handlePayment}
          disabled={!selectedPayment}
          className={`w-full font-bold py-4 rounded-2xl mb-3 transition-all duration-300 ${
            selectedPayment
              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Pay ₹{displayPrice}
        </button>

        {/* Security Note */}
        <div className="flex items-center justify-center space-x-2">
          <Shield className="w-4 h-4 text-green-600" />
          <span className="text-sm text-gray-600">Safe & Secure Payment</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentScreen;
