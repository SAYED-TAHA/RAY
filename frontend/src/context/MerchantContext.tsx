"use client";

import React, { useState, useEffect } from 'react';

import { MerchantContext, MerchantData } from './merchant-context';

export const MerchantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [merchant, setMerchant] = useState<MerchantData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // تحميل بيانات التاجر من localStorage عند بدء التطبيق
  useEffect(() => {
    const savedMerchant = localStorage.getItem('merchantData');
    if (savedMerchant) {
      try {
        setMerchant(JSON.parse(savedMerchant));
      } catch (error) {
        console.error('خطأ في تحميل بيانات التاجر:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const register = async (data: Omit<MerchantData, 'id' | 'isLoggedIn'>) => {
    try {
      // Create merchant in backend
      const response = await fetch('/api/users/merchants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: data.email.split('@')[0],
          email: data.email,
          password: 'tempPassword123', // Should be handled by registration form
          name: data.ownerName,
          role: 'merchant',
          business: {
            businessName: data.businessName,
            businessType: data.businessType,
            phone: data.phone,
            email: data.email,
            address: {
              city: data.city,
              country: 'Egypt'
            }
          },
          verification: {
            email: false,
            phone: false,
            business: false
          }
        })
      });

      if (response.ok) {
        const newMerchantData = await response.json();
        const newMerchant: MerchantData = {
          id: newMerchantData._id,
          businessName: data.businessName,
          ownerName: data.ownerName,
          email: data.email,
          phone: data.phone,
          city: data.city,
          businessType: data.businessType,
          isLoggedIn: true
        };
        setMerchant(newMerchant);
        localStorage.setItem('merchantData', JSON.stringify(newMerchant));
        console.log('تم تسجيل التاجر بنجاح:', newMerchant);
        // Trigger stats refresh by dispatching a custom event
        window.dispatchEvent(new CustomEvent('merchantRegistered'));
      } else {
        const error = await response.json();
        console.error('فشل تسجيل التاجر:', error);
        throw new Error(error.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Error registering merchant:', error);
      // Fallback to local storage if API fails
      const newMerchant: MerchantData = {
        id: Date.now().toString(),
        ...data,
        isLoggedIn: true
      };
      setMerchant(newMerchant);
      localStorage.setItem('merchantData', JSON.stringify(newMerchant));
    }
  };

  const login = (email: string, password: string): boolean => {
    // هنا يتم التحقق من البيانات مع الخادم
    // للآن سنفترض أن الدخول ناجح
    const merchantData: MerchantData = {
      id: Date.now().toString(),
      businessName: 'نشاطي التجاري',
      ownerName: 'المالك',
      email,
      phone: '',
      city: '',
      businessType: 'clinic',
      isLoggedIn: true
    };
    setMerchant(merchantData);
    localStorage.setItem('merchantData', JSON.stringify(merchantData));
    return true;
  };

  const logout = () => {
    setMerchant(null);
    localStorage.removeItem('merchantData');
  };

  const updateMerchant = (data: Partial<MerchantData>) => {
    if (merchant) {
      const updated = { ...merchant, ...data };
      setMerchant(updated);
      localStorage.setItem('merchantData', JSON.stringify(updated));
    }
  };

  if (isLoading) {
    return <div>جاري التحميل...</div>;
  }

  return (
    <MerchantContext.Provider value={{ merchant, register, login, logout, updateMerchant }}>
      {children}
    </MerchantContext.Provider>
  );
};
