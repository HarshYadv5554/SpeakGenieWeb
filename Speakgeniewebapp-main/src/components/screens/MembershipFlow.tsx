import React, { useState } from 'react';
import MembershipPlanScreen from './MembershipPlanScreen';
import PaymentScreen from './PaymentScreen';
import PaymentSuccessScreen from './PaymentSuccessScreen';
import MembershipManageScreen from './MembershipManageScreen';

import { doc, updateDoc, arrayUnion, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { auth } from "../../firebase/config"; 

interface MembershipFlowProps {
  onBack: () => void;
  onComplete: () => void;
  initialScreen?: 'plan' | 'manage';
}

type MembershipScreen = 'plan' | 'payment' | 'success' | 'manage';

const MembershipFlow: React.FC<MembershipFlowProps> = ({ 
  onBack, 
  onComplete, 
  initialScreen = 'plan'
}) => {
  const [currentScreen, setCurrentScreen] = useState<MembershipScreen>(initialScreen);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

  const handleNavigateToPayment = (plan: 'monthly' | 'annual') => {
    setSelectedPlan(plan);
    setCurrentScreen('payment');
  };

  const handlePaymentSuccess = async (plan: "monthly" | "annual", planPayment: number) => {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) throw new Error("User not authenticated");

      const userDocRef = doc(db, "users", userId);
      const userSnap = await getDoc(userDocRef);
      if (!userSnap.exists()) throw new Error("User document not found");

      const { firstName, phoneNumber } = userSnap.data();

      const paymentPlanRef = doc(db, "payment_plan", userId);
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 6);

      if (plan == 'monthly') {
        await updateDoc(paymentPlanRef, {
          plan: "active",
          history: arrayUnion({
            amount: planPayment,
            date: expiryDate,
            method: "Payment",
            plan_type: "Premium",
            status: "Active",
          }),
        });
      } else {
        expiryDate.setMonth(expiryDate.getMonth() + 6)
        await updateDoc(paymentPlanRef, {
          plan: "active",
          history: arrayUnion({
            amount: planPayment,
            date: new Date(),
            expiry: expiryDate,
            method: "Payment",
            plan_type: "Premium",
            status: "Active",
          }),
        });
      }
      

      console.log("Payment recorded in Firestore for", firstName, phoneNumber);

      // Switch screen
      setCurrentScreen("success");
    } catch (error) {
      console.error("Failed to update payment in Firestore:", error);
    }
  };

  const handleBackFromPayment = () => {
    setCurrentScreen('plan');
  };

  const handleBackFromManage = () => {
    onBack();
  };

  const handleGoToUpgrade = () => {
    setCurrentScreen('plan');
  };

  const handleContinueFromSuccess = () => {
    onComplete();
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'plan':
        return (
          <MembershipPlanScreen
            onBack={onBack}
            onNavigateToPayment={handleNavigateToPayment}
          />
        );
      case 'payment':
        return (
          <PaymentScreen
            onBack={handleBackFromPayment}
            onPaymentSuccess={handlePaymentSuccess}
            selectedPlan={selectedPlan}
          />
        );
      case 'success':
        return (
          <PaymentSuccessScreen
            onContinue={handleContinueFromSuccess}
            onClose={handleContinueFromSuccess}
          />
        );
      case 'manage':
        return (
          <MembershipManageScreen
            onBack={handleBackFromManage}
            onGoToUpgrade={handleGoToUpgrade}
            onCancel={handleBackFromManage}
          />
        );
      default:
        return (
          <MembershipPlanScreen
            onBack={onBack}
            onNavigateToPayment={handleNavigateToPayment}
          />
        );
    }
  };

  return <>{renderScreen()}</>;
};

export default MembershipFlow;