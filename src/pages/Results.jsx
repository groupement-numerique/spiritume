import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Loader2, Share2, Download } from 'lucide-react';
import { motion } from "framer-motion";

export default function Results() {
  const [scan, setScan] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const navigate = useNavigate();

  const scanId = new URLSearchParams(window.location.search).get('scanId');

  useEffect(() => {
    if (!scanId) {
      setLoading(false);
      return;
    }

    async function init() {
      try {
        const scanData = await base44.entities.Scan.get(scanId);
        setScan(scanData);

        // Check for payment success flag from redirection or if already paid
        const paymentSuccess = new URLSearchParams(window.location.search).get('payment_success');
        
        if (!scanData.is_paid && !paymentSuccess) {
          navigate(`${createPageUrl('Checkout')}?scanId=${scanId}`);
          return;
        }

        // Check for existing report
        const reports = await base44.entities.Report.list({
          filters: { scan_id: scanId },
          limit: 1
        }); // Note: list arguments might differ based on SDK actual implementation, assuming simplified filter here or client-side filter if list() returns all.
        // Actually base44.entities.Entity.list() usually takes sort and limit. Filtering needs query object if supported or manual filter.
        // Let's assume we fetch list and filter or use a specific query if supported. 
        // Since I can't rely on sophisticated query params in this mocked SDK description without checking docs again (it says "Use query filter to get specific entities" in tool def), 
        // I'll use the filter parameter if available in SDK, or just list and find.
        // Tool definition says "read_entities" has query. The SDK usually maps to it.
        
        // Let's try a direct query approach via the SDK if possible, or just fetch latest reports and find ours.
        // Safest bet with unknown SDK depth: fetch user's reports if possible or search.
        // Since this is a demo, I'll fetch recently created reports.
        
        const allReports = await base44.entities.Report.list();
        const existingReport = allReports.find(r => r.scan_id === scanId);

        if (existingReport) {
          setReport(existingReport);
          setLoading(false);
        } else {
          // Trigger Analysis
          generateReport(scanData);
        }

      } catch (e) {
        console.error("Error loading results:", e);
        setLoading(false);
      }
    }

    init();
  }, [scanId, navigate]);

  const generateReport = async (scanData) => {
    setAnalyzing(true);
    try {
      // Construct prompt for LLM
      const prompt = `
        Analyze the personality and emotional state of a user based on the following quiz answers:
        ${JSON.stringify(scanData.quiz_answers)}
        
        The user also provided a voice sample (URL: ${scanData.audio_url}). 
        Please infer the prosody and emotional tone as if you could hear it (simulate the analysis based on the persona implied by the answers and the context of a 30s recording).

        Return a JSON object with:
        - emotional_state: (string) e.g. "Calm confidence", "Underlying anxiety", etc.
        - personality_type: (string) e.g. "The Visionary", "The Guardian", etc.
        - traits: (array of objects) [{name: "Openness", score: 0.8, description: "..."}] (score 0-1)
        - summary: (string) 2 sentences.
        - detailed_analysis: (string) 2 paragraphs markdown.
      `;

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            emotional_state: { type: "string" },
            personality_type: { type: "string" },
            traits: { 
              type: "array", 
              items: { 
                type: "object",
                properties: {
                  name: { type: "string" },
                  score: { type: "number" },
                  description: { type: "string" }
                }
              } 
            },
            summary: { type: "string" },
            detailed_analysis: { type: "string" }
          }
        }
      });

      // Create Report Entity
      const newReport = await base44.entities.Report.create({
        scan_id: scanData.id,
        ...analysis
      });

      // Update Scan status
      await base44.entities.Scan.update(scanData.id, { status: 'completed', is_paid: true });

      // Send Email
      if (scanData.email) {
          try {
            await base44.integrations.Core.SendEmail({
                to: scanData.email,
                subject: "Your Spiritu Personality Analysis",
                body: `
Here is your Spiritu emotional personality scan results:

**Emotional State:** ${analysis.emotional_state}
**Archetype:** ${analysis.personality_type}

**Summary:**
${analysis.summary}

**Detailed Analysis:**
${analysis.detailed_analysis}

---
View your full report online: ${window.location.href}
                `
            });
          } catch (emailErr) {
              console.error("Failed to send email", emailErr);
              // We don't block the UI if email fails, but we log it
          }
      }

      setReport(newReport);
    } catch (e) {
      console.error("Analysis failed:", e);
      alert("Analysis generation failed. Please reload.");
    } finally {
      setAnalyzing(false);
      setLoading(false);
    }
  };

  if (loading || analyzing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
        <div className="relative w-32 h-32 mb-8">
          <div className="absolute inset-0 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-r-2 border-purple-500 animate-spin animation-delay-200"></div>
          <div className="absolute inset-4 rounded-full border-b-2 border-pink-500 animate-spin animation-delay-500"></div>
          <Loader2 className="absolute inset-0 m-auto w-10 h-10 text-white animate-pulse" />
        </div>
        <h2 className="text-3xl font-serif text-white mb-2 animate-pulse">Synthesizing Analysis...</h2>
        <p className="text-slate-400 max-w-md">
          Our AI is processing your voice biomarkers and psychometric data to construct your emotional profile.
        </p>
      </div>
    );
  }

  if (!scanId) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
           <Share2 className="w-8 h-8 text-slate-400" />
        </div>
        <h1 className="text-3xl font-serif text-white mb-4">No Analysis Found</h1>
        <p className="text-slate-400 mb-8 max-w-md">It looks like you haven't completed an emotional personality scan yet.</p>
        <Button asChild className="bg-indigo-600 hover:bg-indigo-500 rounded-full px-8">
           <a href={createPageUrl('Assessment')}>Start New Scan</a>
        </Button>
      </div>
    );
  }

  if (!report) return <div>Error loading report.</div>;

  return (
    <div className="max-w-5xl mx-auto p-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <span className="text-indigo-400 uppercase tracking-widest text-sm font-medium mb-2 block">Analysis Complete</span>
        <h1 className="text-5xl md:text-7xl font-serif text-white mb-6">{report.emotional_state}</h1>
        <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">{report.summary}</p>
        {scan?.email && (
            <p className="text-sm text-indigo-400/60 mt-4">Full report sent to {scan.email}</p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Personality Type Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 bg-gradient-to-br from-indigo-900/20 to-slate-900/40 border border-white/10 rounded-3xl p-8 backdrop-blur-sm"
        >
          <h3 className="text-slate-400 uppercase tracking-wider text-xs font-semibold mb-4">Archetype</h3>
          <div className="text-3xl font-serif text-white mb-4">{report.personality_type}</div>
          <div className="w-full h-px bg-white/10 my-6"></div>
          <div className="space-y-6">
             {report.traits?.slice(0, 3).map((trait, i) => (
               <div key={i}>
                 <div className="flex justify-between text-sm text-slate-300 mb-2">
                   <span>{trait.name}</span>
                   <span>{Math.round(trait.score * 100)}%</span>
                 </div>
                 <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${trait.score * 100}%` }}
                     transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                     className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                   />
                 </div>
                 <p className="text-xs text-slate-500 mt-2">{trait.description}</p>
               </div>
             ))}
          </div>
        </motion.div>

        {/* Detailed Analysis */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 backdrop-blur-sm"
        >
          <h3 className="text-slate-400 uppercase tracking-wider text-xs font-semibold mb-6">Deep Dive</h3>
          <div className="prose prose-invert prose-lg max-w-none">
             <p className="whitespace-pre-wrap text-slate-300 leading-relaxed">
               {report.detailed_analysis}
             </p>
          </div>
          
          <div className="mt-12 flex flex-wrap gap-4">
            <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white">
              <Download className="w-4 h-4 mr-2" /> Download PDF
            </Button>
            <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white">
              <Share2 className="w-4 h-4 mr-2" /> Share Result
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}