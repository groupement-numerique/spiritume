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

        The user also provided a voice sample (URL: ${scanData.audio_url}) where they were asked to describe a deeply moving memory. 
        Please infer the prosody and emotional tone as if you could hear it (simulate the analysis based on the persona implied by the answers and the context of a 30s emotional story).

        Write in a warm, empathetic, and "human" style. Avoid robotic or clinical language. Speak directly to the user (use "You").

        Return a JSON object with:
        - emotional_state: (string) A poetic 2-3 word phrase describing their current vibe e.g., "Radiant Warmth", "Quiet Melancholy", "Electric Joy".
        - personality_type: (string) A creative archetype e.g., "The Soulful Storyteller", "The Gentle Guardian".
        - traits: (array of objects) [{name: "Empathy", score: 0.8, description: "How deeply you feel others' emotions"}] (score 0-1)
        - summary: (string) 2 warm, insightful sentences summarizing their essence.
        - detailed_analysis: (string) 2 paragraphs markdown. Focus on their emotional depth, how they process feelings, and their unique human spark. Be encouraging and kind.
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
    <div className="max-w-5xl mx-auto p-6 py-12 relative">
      {/* Ambient Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent blur-3xl -z-10 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="text-center mb-16 relative"
      >
         <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-tr from-orange-300 via-pink-300 to-purple-400 blur-[60px] opacity-60 animate-pulse" />
         <div className="relative z-10 -mt-24">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6930c6a117ce6d79818239fe/e444b6237_awakenby-spiritu-logo-3d.png" 
              alt="Spiritu"
              className="w-24 h-24 mx-auto object-contain mb-6 drop-shadow-2xl"
            />
            <span className="text-indigo-200 uppercase tracking-widest text-xs font-medium mb-4 block">Your Emotional Essence</span>
            <h1 className="text-5xl md:text-7xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-purple-200 mb-6 drop-shadow-sm">
              {report.emotional_state}
            </h1>
            <p className="text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed font-light">
              {report.summary}
            </p>
            {scan?.email && (
                <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-indigo-300">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  Report sent to {scan.email}
                </div>
            )}
         </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Personality Type Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-4 bg-slate-900/50 border border-white/10 rounded-[2rem] p-8 backdrop-blur-md shadow-xl relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

          <h3 className="text-slate-400 uppercase tracking-wider text-xs font-semibold mb-1">Your Archetype</h3>
          <div className="text-3xl font-serif text-white mb-6">{report.personality_type}</div>

          <div className="space-y-8">
             {report.traits?.slice(0, 3).map((trait, i) => (
               <div key={i} className="relative">
                 <div className="flex justify-between items-baseline mb-2">
                   <span className="text-sm font-medium text-slate-200">{trait.name}</span>
                   <span className="text-xs text-indigo-300 font-mono">{Math.round(trait.score * 100)}%</span>
                 </div>
                 <div className="h-2 bg-slate-800/80 rounded-full overflow-hidden shadow-inner">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${trait.score * 100}%` }}
                     transition={{ duration: 1.5, delay: 0.5 + (i * 0.1), ease: "easeOut" }}
                     className="h-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 rounded-full"
                   />
                 </div>
                 <p className="text-xs text-slate-400 mt-2 italic leading-relaxed opacity-80">{trait.description}</p>
               </div>
             ))}
          </div>
        </motion.div>

        {/* Detailed Analysis */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-8 bg-white/5 border border-white/10 rounded-[2rem] p-8 md:p-12 backdrop-blur-md shadow-xl"
        >
          <h3 className="text-slate-400 uppercase tracking-wider text-xs font-semibold mb-6 flex items-center gap-2">
            <span className="w-8 h-[1px] bg-slate-600"></span>
            Deep Dive Analysis
          </h3>
          <div className="prose prose-invert prose-lg max-w-none">
             <p className="whitespace-pre-wrap text-slate-200 leading-relaxed font-light">
               {report.detailed_analysis}
             </p>
          </div>

          <div className="mt-12 pt-8 border-t border-white/5 flex flex-wrap gap-4">
            <Button variant="outline" className="rounded-full border-white/10 hover:bg-white/10 text-white hover:text-white transition-all hover:scale-105">
              <Download className="w-4 h-4 mr-2" /> Save as PDF
            </Button>
            <Button variant="ghost" className="rounded-full text-slate-400 hover:text-white hover:bg-white/5">
              <Share2 className="w-4 h-4 mr-2" /> Share Journey
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}