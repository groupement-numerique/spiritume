import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Mic, Shield } from 'lucide-react';

export default function Home() {
  useEffect(() => {
    document.title = "Spiritu — 30s Voice Personality & Emotion Scan (€1)";
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://yourdomain.com/#organization",
        "name": "Spiritu",
        "url": "https://yourdomain.com",
        "logo": "https://yourdomain.com/assets/logo.png",
        "description": "Spiritu: instant voice-based emotional & personality scan — 30s voice + 5-question micro-quiz, results for €1.",
        "sameAs": [
          "https://youtube.com/@spiritu",
          "https://www.instagram.com/spiritu",
          "https://www.tiktok.com/@spiritu"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+44-20-0000-0000",
          "contactType": "customer support",
          "email": "support@yourdomain.com",
          "areaServed": "EU"
        }
      },
      {
        "@type": "Brand",
        "@id": "https://yourdomain.com/#brand",
        "name": "Spiritu",
        "url": "https://yourdomain.com",
        "logo": "https://yourdomain.com/assets/logo.png",
        "description": "Voice-first emotional personality scanning product and micro-service."
      },
      {
        "@type": "WebSite",
        "@id": "https://yourdomain.com/#website",
        "url": "https://yourdomain.com",
        "name": "Spiritu",
        "publisher": { "@id": "https://yourdomain.com/#organization" },
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://yourdomain.com/search?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "WebPage",
        "@id": "https://yourdomain.com/landing#webpage",
        "url": "https://yourdomain.com/landing",
        "name": "Spiritu — Instant Voice Personality Scan",
        "isPartOf": { "@id": "https://yourdomain.com/#website" },
        "description": "Landing for Spiritu. Speak for 30s, take 5 quick questions, pay €1, get your emotional personality report."
      },
      {
        "@type": "WebApplication",
        "@id": "https://yourdomain.com/#webapp",
        "name": "Spiritu Web App",
        "url": "https://yourdomain.com/app",
        "applicationCategory": "UtilitiesApplication",
        "description": "Web app for recording a voice sample and delivering emotional & personality analysis.",
        "operatingSystem": "All",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "EUR",
          "price": "1",
          "url": "https://yourdomain.com/app/checkout"
        }
      },
      {
        "@type": "MobileApplication",
        "@id": "https://yourdomain.com/#mobileapp",
        "name": "Spiritu (iOS & Android)",
        "operatingSystem": "iOS, Android",
        "applicationCategory": "Personalization",
        "url": "https://yourdomain.com/app",
        "description": "Mobile app that analyzes emotional tone and personality from a short voice sample and a mini-quiz.",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "EUR",
          "price": "1"
        }
      },
      {
        "@type": "Product",
        "@id": "https://yourdomain.com/#product",
        "name": "Spiritu Emotional Personality Scan",
        "image": "https://yourdomain.com/assets/product.png",
        "description": "A fast €1 emotional personality scan using voice analysis and a micro questionnaire.",
        "brand": { "@id": "https://yourdomain.com/#brand" },
        "offers": {
          "@type": "Offer",
          "url": "https://yourdomain.com/app/checkout",
          "priceCurrency": "EUR",
          "price": "1",
          "availability": "http://schema.org/InStock"
        }
      },
      {
        "@type": "Service",
        "@id": "https://yourdomain.com/#service",
        "name": "Voice-Based Emotional Personality Analysis",
        "description": "AI service that extracts emotion, tone, personality traits, and recommended actions from a 30-second voice sample and questionnaire.",
        "provider": { "@id": "https://yourdomain.com/#organization" }
      },
      {
        "@type": "OfferCatalog",
        "@id": "https://yourdomain.com/#offercatalog",
        "name": "Spiritu Offers",
        "itemListElement": [
          { "@type": "Offer", "itemOffered": { "@id": "https://yourdomain.com/#product" } },
          {
            "@type": "Offer",
            "itemOffered": { "@type": "Product", "name": "Spiritu Deep Report", "description": "Expanded emotional & personality report (upsell)", "offers": { "@type": "Offer", "price": "9", "priceCurrency": "EUR" } }
          }
        ]
      },
      {
        "@type": "Person",
        "@id": "https://yourdomain.com/#founder",
        "name": "Founder Name",
        "url": "https://yourdomain.com/about",
        "jobTitle": "Founder & CEO",
        "worksFor": { "@id": "https://yourdomain.com/#organization" }
      },
      {
        "@type": "FAQPage",
        "@id": "https://yourdomain.com/faq#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How does Spiritu analyze my personality?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Spiritu analyzes your voice's tone, prosody and emotional markers together with answers to a short psychometric quiz to estimate personality traits and current emotional state."
            }
          },
          {
            "@type": "Question",
            "name": "How long does the test take?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "About 45–90 seconds total: 5 short quiz questions + a 30-second voice recording."
            }
          },
          {
            "@type": "Question",
            "name": "Is my voice data private?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes — voice files are processed securely and stored only as needed for analysis. See our privacy page for details."
            }
          }
        ]
      },
      {
        "@type": "HowTo",
        "@id": "https://yourdomain.com/howto#howto",
        "name": "How to get your Spiritu personality scan",
        "description": "Step-by-step how-to for the Spiritu audio personality scan.",
        "step": [
          { "@type": "HowToStep", "position": 1, "text": "Open the Spiritu landing page." },
          { "@type": "HowToStep", "position": 2, "text": "Complete the 5-question micro-quiz." },
          { "@type": "HowToStep", "position": 3, "text": "Record a 30-second voice sample on the prompted topic." },
          { "@type": "HowToStep", "position": 4, "text": "Pay €1 to unlock your instant emotional personality report." }
        ]
      },
      {
        "@type": "QAPage",
        "@id": "https://yourdomain.com/qas#qapage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Can Spiritu detect mood and long-term personality?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Spiritu focuses on current emotional state and personality markers from speech patterns; for deep personality diagnostics, we offer an upsell."
            }
          }
        ]
      },
      {
        "@type": "Review",
        "@id": "https://yourdomain.com/#sample-review",
        "author": { "@type": "Person", "name": "Test User" },
        "datePublished": "2025-01-01",
        "reviewBody": "Quick and surprisingly accurate — love the €1 price point.",
        "reviewRating": { "@type": "Rating", "ratingValue": "4", "bestRating": "5" },
        "itemReviewed": { "@id": "https://yourdomain.com/#product" }
      },
      {
        "@type": "AggregateRating",
        "@id": "https://yourdomain.com/#agg-rating",
        "itemReviewed": { "@id": "https://yourdomain.com/#product" },
        "ratingValue": "4.5",
        "reviewCount": "128"
      }
    ]
  };

  return (
    <div>
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>

      {/* Hero Section */}
      <header className="max-w-6xl mx-auto px-6 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6">
          <img src="https://placehold.co/140x50/5b21b6/white?text=Spiritu" alt="Spiritu logo" className="mb-4" />
          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight leading-tight">
            Spiritu — Hear your truth. <br/>Know yourself.
          </h1>
          <p className="text-lg text-slate-600 max-w-lg leading-relaxed">
            Speak for 30 seconds, take a 5-question micro-quiz and get a personalised emotional & personality profile for €1.
          </p>
          <div className="pt-4">
            <Button asChild size="lg" className="bg-indigo-700 hover:bg-indigo-800 text-white text-lg px-8 py-6 rounded-xl shadow-lg shadow-indigo-200">
              <Link to={createPageUrl('Assessment')}>Try Spiritu — €1</Link>
            </Button>
          </div>
        </div>

        <div className="flex-1 w-full">
          <div className="bg-white p-8 rounded-2xl shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100">
            <h3 className="text-xl font-bold text-slate-900 mb-6">How it works</h3>
            <ol className="space-y-4">
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">1</span>
                <span className="text-slate-600 pt-1">Answer a quick 5-question micro-quiz</span>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">2</span>
                <span className="text-slate-600 pt-1">Record a 30s voice sample</span>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">3</span>
                <span className="text-slate-600 pt-1">Pay €1 — get your instant personality & emotion report</span>
              </li>
            </ol>
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-indigo-900 font-semibold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-600" /> Fast. Private. Insightful.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        
        {/* Mock Start Section (Directs to App) */}
        <section id="start" className="bg-white p-8 rounded-2xl shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Start the scan</h2>
          
          <div className="space-y-6 opacity-70 pointer-events-none select-none" aria-hidden="true">
             {/* Visual representation of the quiz to look like the landing page requested, but inactive */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">1) How would you describe your current energy?</label>
              <div className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-500">Select...</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">2) Quick question: What's one word to describe your day?</label>
              <div className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-500">e.g., busy, peaceful</div>
            </div>
          </div>

          <div className="mt-8 relative">
             {/* Overlay to direct to actual app */}
             <div className="absolute inset-0 flex items-center justify-center">
             </div>
             <div className="text-center">
               <p className="text-slate-600 mb-4">Ready to discover your profile?</p>
               <Button asChild size="lg" className="bg-indigo-700 hover:bg-indigo-800 w-full sm:w-auto text-lg px-12 py-6 rounded-xl">
                 <Link to={createPageUrl('Assessment')}>
                   Start Full Scan <ArrowRight className="ml-2 w-5 h-5" />
                 </Link>
               </Button>
             </div>
          </div>
        </section>

        <section className="bg-white p-8 rounded-2xl shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Why voice?</h3>
              <p className="text-slate-600 leading-relaxed">
                Voice carries prosody, pitch, tempo and micro-pauses — all signals of emotion. Spiritu combines those signals with psychometric quiz answers to create a fast, AI-backed emotional profile.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white p-8 rounded-2xl shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
              <Shield className="w-6 h-6" />
            </div>
            <div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">Privacy & consent</h3>
               <p className="text-slate-600 leading-relaxed">
                 We process voice samples securely. By recording you consent to temporary processing. You can request deletion at any time — see our privacy page.
               </p>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}