import React, { useState, useEffect } from 'react';
import { ChevronLeft, Crown, X } from 'lucide-react';
import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

interface MembershipManageScreenProps {
  onBack: () => void;
  onGoToUpgrade: () => void;
  onCancel: () => void;
}

interface PaymentHistoryItem {
  date: string;
  amount: number;
  method: string;
  plan_type: string;
  status: string;
}

const MembershipManageScreen: React.FC<MembershipManageScreenProps> = ({ onBack }) => {
  const [membershipStatus, setMembershipStatus] = useState<'active' | 'expired' | 'expiring' | 'free' | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alreadyCanceled, setAlreadyCanceled] = useState(false)
  const [showAlert, setShowAlert] = useState(false)

  const db = getFirestore();
  const auth = getAuth();

  useEffect(() => {
    const fetchPlan = async () => {
      setLoading(true);
      try {
        const user = auth.currentUser;
        if (!user) {
          setMembershipStatus('free');
          setLoading(false);
          return;
        }

        const docRef = doc(db, 'payment_plan', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const plan = data.plan || 'free';
          const history = data.history || [];

          setPaymentHistory(history);

          if (plan === 'active') setMembershipStatus('active');
          else if (plan === 'expiring') {
            setMembershipStatus('active')
            setAlreadyCanceled(true)
          }
          else setMembershipStatus('free');
        } else {
          setMembershipStatus('free');
        }
      } catch (err) {
        console.error('Error fetching plan:', err);
        setMembershipStatus('free');
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [auth.currentUser]);

  const handleCancel = async () => {
    try {
      if (alreadyCanceled) {
        alert("Your plan has already been cancelled. You will have access to Premium features until your current plan's time period ends.")
        onBack()
      }
      else {
        const user = auth.currentUser;
        if (!user) return;

        const docRef = doc(db, 'payment_plan', user.uid);
        
        await updateDoc(docRef, { plan: 'expiring' });

        setMembershipStatus('active');
        setShowCancelModal(false);
        alert("Your Premium Plan has been cancelled. You will have access to Premium features until your current plan's time period concludes.")
        onBack();
      }
    } catch (err) {
      console.error('Error cancelling membership:', err);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-gray-600">Loading...</div>;
  }

  if (membershipStatus === 'free') return null;

  return (
    <div className="h-screen bg-white flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">Manage Membership</h1>
        <div className="w-10" />
      </div>

      {/* Membership Info */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <div className="bg-gray-50 rounded-2xl p-4 mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <Crown className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Premium Plan (Annual)</h3>
              <p className="text-sm font-medium text-green-600">Membership Status: Active</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            You can <span className="text-red-600 font-medium">cancel</span> your subscription anytime.
          </p>
        </div>

        {/* Payment History */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment History</h2>
          {paymentHistory.length > 0 ? (
            <div className="space-y-3">
              {paymentHistory
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                    <div className="flex justify-between text-sm font-medium text-gray-900 mb-1">
                      <span>{item.plan_type} Plan</span>
                      <span>₹{item.amount}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      <p>{new Date(item.date).toLocaleDateString()}</p>
                      <p className="capitalize">Method: {item.method}</p>
                      <p>Status: {item.status}</p>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No payments found.</p>
          )}
        </div>
      </div>

      {/* Cancel Button */}
      <div className="px-6 pb-6">
        <button
          onClick={() => setShowCancelModal(true)}
          className="w-full border-2 border-red-500 text-red-500 font-bold py-4 rounded-2xl hover:bg-red-50 transition-colors"
        >
          Cancel Membership
        </button>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-6 mx-6 w-full max-w-sm relative">
            <button
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Are you sure you want to cancel?
              </h3>
              <p className="text-gray-600">You'll lose access to premium features.</p>
            </div>
            <button onClick={handleCancel} className="w-full text-red-600 font-semibold py-3">
              Confirm Cancel
            </button>
          </div>
        </div>
      )}
      {showAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 max-w-sm text-center shadow-lg">
            <p className="text-gray-900 mb-4">{"Membership Already Expiring. You will have access to premium features until your paid time period ends."}</p>
            <button
              onClick={() => setShowAlert(false)}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-lg"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembershipManageScreen;
