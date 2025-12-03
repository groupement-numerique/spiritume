import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Mic, Brain, ArrowRight, Activity, Fingerprint } from 'lucide-react';

export default function Home() {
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
      }
    ]
  };

  return (
    <div className="flex flex-col items-center">
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
      
      {/* Hero Section */}
      <section className="w-full py-24 md:py-32 px-4 text-center relative overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-indigo-300 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            AI-Powered Emotional Intelligence
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-medium leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-slate-400">
            Unlock the hidden layers<br />of your personality.
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Spiritu combines voice prosody analysis with psychometrics to reveal your true emotional state and personality traits in under 90 seconds.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
            <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-slate-200 rounded-full px-8 h-14 text-base shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all hover:scale-105">
              <Link to={createPageUrl('Assessment')}>
                <span className="mr-2">Start Your Scan</span> <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="text-slate-300 hover:text-white hover:bg-white/5 rounded-full px-8 h-14 text-base">
              <Link to={createPageUrl('FAQ')}>How it works</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="w-full max-w-7xl px-4 py-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            icon: Mic,
            title: "Voice Analysis",
            desc: "We analyze micro-tremors, tone, and cadence in a 30s voice sample to detect subconscious emotional markers."
          },
          {
            icon: Brain,
            title: "Psychometrics",
            desc: "5 calibrated questions cross-reference your voice data to provide a comprehensive personality snapshot."
          },
          {
            icon: Activity,
            title: "Instant Report",
            desc: "Get immediate insights into your emotional baseline, stress levels, and key personality drivers for just €1."
          }
        ].map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            viewport={{ once: true }}
            className="p-8 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors backdrop-blur-sm"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-6 text-indigo-400">
              <feature.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif mb-3 text-slate-100">{feature.title}</h3>
            <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Pricing/CTA */}
      <section className="w-full py-24 bg-gradient-to-b from-transparent to-indigo-950/30">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif mb-6">The deepest insight for the smallest price.</h2>
          <p className="text-slate-400 mb-12">Experience the full power of Spiritu's analysis engine.</p>
          
          <div className="inline-flex items-stretch rounded-3xl bg-slate-950 border border-white/10 p-2 max-w-sm w-full mx-auto">
            <div className="flex-1 p-6 flex flex-col items-center">
              <span className="text-sm text-slate-500 uppercase tracking-wider font-medium mb-2">Standard Scan</span>
              <div className="text-4xl font-serif text-white mb-1">€1</div>
              <span className="text-xs text-slate-500 mb-6">One-time payment</span>
              <Button asChild className="w-full bg-indigo-600 hover:bg-indigo-500 rounded-xl">
                <Link to={createPageUrl('Assessment')}>Begin Assessment</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}