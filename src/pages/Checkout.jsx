import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Loader2, Lock, ShieldCheck, CreditCard } from 'lucide-react';

export default function Checkout() {
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const navigate = useNavigate();

  const scanId = new URLSearchParams(window.location.search).get('scanId');

  useEffect(() => {
    async function loadScan() {
      if (!scanId) {
        navigate(createPageUrl('Home'));
        return;
      }
      try {
        const data = await base44.entities.Scan.get(scanId);
        setScan(data);
        if (data.is_paid) {
          navigate(`${createPageUrl('Results')}?scanId=${scanId}`);
        }
      } catch (e) {
        console.error(e);
        alert("Scan not found");
      } finally {
        setLoading(false);
      }
    }
    loadScan();
  }, [scanId, navigate]);

  const handlePayment = async () => {
    setProcessingPayment(true);
    try {
      // Mock payment processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await base44.entities.Scan.update(scanId, { 
        is_paid: true,
        status: 'processing'
      });
      
      navigate(`${createPageUrl('Results')}?scanId=${scanId}`);
    } catch (e) {
      console.error(e);
      alert("Payment failed. Please try again.");
      setProcessingPayment(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden relative z-10">
        <div className="bg-slate-50 p-8 border-b border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-serif text-slate-900">Order Summary</h2>
              <p className="text-slate-500 text-sm">Spiritu Emotional Analysis</p>
            </div>
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          
          <div className="flex justify-between items-center py-4 border-t border-slate-200 mt-4">
            <span className="font-medium text-slate-700">Analysis Report</span>
            <span className="font-bold text-slate-900">€1.00</span>
          </div>
          <div className="flex justify-between items-center pt-2 text-sm text-slate-500">
             <span>Tax</span>
             <span>€0.00</span>
          </div>
           <div className="flex justify-between items-center py-4 border-t border-slate-200 mt-4">
            <span className="font-bold text-lg text-slate-900">Total</span>
            <span className="font-bold text-2xl text-indigo-600">€1.00</span>
          </div>
        </div>

        <div className="p-8 bg-white space-y-6">
          <div className="space-y-3">
             <div className="p-3 border border-indigo-100 bg-indigo-50/50 rounded-xl flex items-center gap-3">
               <CreditCard className="text-indigo-600 w-5 h-5" />
               <span className="text-sm font-medium text-slate-700">Card ending in 4242</span>
             </div>
          </div>

          <Button 
            onClick={handlePayment} 
            disabled={processingPayment}
            className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-200"
          >
            {processingPayment ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
            ) : (
              "Pay €1.00 & Unlock Results"
            )}
          </Button>
          
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-3 h-3" />
            Secure 256-bit SSL Encrypted Payment
          </div>
        </div>
      </div>
    </div>
  );
}