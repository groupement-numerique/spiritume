import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Loader2, Lock, ShieldCheck, Mail, ExternalLink } from 'lucide-react';

export default function Checkout() {
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // TODO: USER MUST REPLACE THIS WITH THEIR OWN STRIPE PAYMENT LINK
  // Configure Stripe to redirect to: https://<your-app-url>/Results?scanId={CHECKOUT_SESSION_CLIENT_REFERENCE_ID}&success=true
  const STRIPE_PAYMENT_LINK_URL = "https://buy.stripe.com/test_placeholder"; 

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
        // Fallback: If we can't load scan (permissions), we can still show checkout if we have the ID
        // But we won't know if it's already paid.
        // We'll assume it's NOT paid if we are here.
        console.log("Could not load scan details, proceeding with ID only");
      } finally {
        setLoading(false);
      }
    }
    loadScan();
  }, [scanId, navigate]);

  const handlePayment = () => {
    // In a real integration:
    // 1. Pass the scanId as client_reference_id to Stripe
    // 2. The user pays on Stripe
    // 3. Stripe redirects back to the app
    
    // For this demo, we ask the user to simulate or configure
    if (STRIPE_PAYMENT_LINK_URL.includes('test_placeholder')) {
        const mock = window.confirm("App is in DEMO mode. Click OK to simulate a successful payment, or Cancel to stay here.\n\nTo enable real payments, edit pages/Checkout.js and replace STRIPE_PAYMENT_LINK_URL with your actual Stripe Payment Link.");
        if (mock) {
            navigate(`${createPageUrl('Results')}?scanId=${scanId}&payment_success=true`);
        }
    } else {
        // Real redirect - we append the scanId so we can track it in the webhook or success url (if stripe supports it in query params)
        // Note: Stripe Payment Links support ?client_reference_id=...
        window.location.href = `${STRIPE_PAYMENT_LINK_URL}?client_reference_id=${scanId}`;
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden relative z-10">
        <div className="bg-slate-50 p-8 border-b border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-serif text-slate-900">Unlock Report</h2>
              <p className="text-slate-500 text-sm">Spiritu Emotional Analysis</p>
            </div>
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          
          <div className="flex justify-between items-center py-4 border-t border-slate-200 mt-4">
            <span className="font-medium text-slate-700">Detailed Analysis</span>
            <span className="font-bold text-slate-900">€2.99</span>
          </div>
          <div className="flex justify-between items-center pt-2 text-sm text-slate-500">
             <span>Recipient</span>
             <span className="truncate max-w-[150px]">{scan?.email}</span>
          </div>
           <div className="flex justify-between items-center py-4 border-t border-slate-200 mt-4">
            <span className="font-bold text-lg text-slate-900">Total</span>
            <span className="font-bold text-2xl text-indigo-600">€2.99</span>
          </div>
        </div>

        <div className="p-8 bg-white space-y-6">
          <div className="bg-indigo-50 text-indigo-800 text-sm p-4 rounded-xl flex gap-3 items-start">
            <Mail className="w-5 h-5 shrink-0 mt-0.5" />
            <p>Results will be sent to <strong>{scan?.email}</strong>.</p>
          </div>

          <Button 
            onClick={handlePayment} 
            className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-200 flex justify-between px-6"
          >
            <span>Pay Securely</span>
            <ExternalLink className="w-4 h-4 opacity-70" />
          </Button>
          
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-3 h-3" />
            Payments processed securely by Stripe
          </div>
        </div>
      </div>
    </div>
  );
}