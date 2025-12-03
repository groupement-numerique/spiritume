import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Loader2, Lock, ShieldCheck, CreditCard, Mail } from 'lucide-react';

export default function Checkout() {
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Placeholder for Stripe Payment Link - User should replace this
  // IMPORTANT: Set the "redirect_url" or "success_url" in Stripe to: https://your-app-url.com/results?scanId={SCAN_ID}
  // You can pass client_reference_id or use url parameters if your stripe link supports it, 
  // but for a simple link, you usually just configure the success url in Stripe dashboard.
  // For this demo, we'll assume the user manually configures Stripe to redirect back to /results?scanId=...
  const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/test_placeholder"; 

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
        // If we could verify payment status here via API, we would. 
        // For now, if they are here, they need to pay.
      } catch (e) {
        console.error(e);
        alert("Scan not found");
      } finally {
        setLoading(false);
      }
    }
    loadScan();
  }, [scanId, navigate]);

  const handlePayment = () => {
    // In a real app, you might want to pass the scanId to Stripe via client_reference_id parameter
    // e.g. `${STRIPE_PAYMENT_LINK}?client_reference_id=${scanId}`
    // And ensure Stripe redirects back to `${window.location.origin}/results?scanId=${scanId}`
    
    // Since we can't know the exact format of the user's stripe link, we'll just open it.
    // We'll assume the user will configure the redirect in Stripe.
    
    // For the sake of this demo working without a real link:
    // We will simulate a redirect. 
    // UNCOMMENT THE LINE BELOW FOR REAL PRODUCTION USE:
    // window.location.href = STRIPE_PAYMENT_LINK;
    
    // SIMULATION (Remove this in production):
    const confirm = window.confirm("This is a placeholder for the Stripe Payment Link. In production, this would redirect to Stripe. Click OK to simulate a successful payment and redirection.");
    if (confirm) {
        navigate(`${createPageUrl('Results')}?scanId=${scanId}&payment_success=true`);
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
            <span className="font-bold text-slate-900">€1.00</span>
          </div>
          <div className="flex justify-between items-center pt-2 text-sm text-slate-500">
             <span>Recipient</span>
             <span className="truncate max-w-[150px]">{scan?.email}</span>
          </div>
           <div className="flex justify-between items-center py-4 border-t border-slate-200 mt-4">
            <span className="font-bold text-lg text-slate-900">Total</span>
            <span className="font-bold text-2xl text-indigo-600">€1.00</span>
          </div>
        </div>

        <div className="p-8 bg-white space-y-6">
          <div className="bg-indigo-50 text-indigo-800 text-sm p-4 rounded-xl flex gap-3 items-start">
            <Mail className="w-5 h-5 shrink-0 mt-0.5" />
            <p>Your full emotional personality report will be sent to <strong>{scan?.email}</strong> immediately after payment.</p>
          </div>

          <Button 
            onClick={handlePayment} 
            className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-200"
          >
            Pay €1.00 via Stripe
          </Button>
          
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-3 h-3" />
            Secure Payment via Stripe
          </div>
        </div>
      </div>
    </div>
  );
}