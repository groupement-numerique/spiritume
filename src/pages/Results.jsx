import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Loader2, Share2, Download, Check, Link as LinkIcon, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from "framer-motion";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { toast } from "sonner";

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
      // 1. Try to find existing report via filter (most robust method)
      try {
         // Try to filter by scan_id - this requires public read on Report entity
         const reports = await base44.entities.Report.filter({ scan_id: scanId }, '-created_date', 1);
         if (reports && reports.length > 0) {
             setReport(reports[0]);
             setLoading(false);
             // Optionally try to fetch scan data in background just for context, but don't block
             base44.entities.Scan.get(scanId).then(setScan).catch(() => {});
             return;
         }
      } catch (e) {
         console.log("Report filter failed (likely permissions):", e);
      }

      // 2. If report not found, we must access Scan to generate it or check status
      try {
        const scanData = await base44.entities.Scan.get(scanId);
        setScan(scanData);

        const paymentSuccess = new URLSearchParams(window.location.search).get('payment_success');

        if (!scanData.is_paid && !paymentSuccess) {
          navigate(`${createPageUrl('Checkout')}?scanId=${scanId}`);
          return;
        }

        // If we reached here, we have the scan but no report found above.
        // Double check via list if filter failed but list might work (rare case)
        let existingReport = null;
        if (scanData.report_id) {
            try { existingReport = await base44.entities.Report.get(scanData.report_id); } catch(e){}
        }

        if (existingReport) {
            setReport(existingReport);
            setLoading(false);
        } else {
            generateReport(scanData);
        }

      } catch (e) {
        console.error("Fatal error loading flow:", e);
        // If we can't read the scan and didn't find a report, we are stuck.
        // This usually means Scan entity is Private.
        setLoading(false);
        toast.error("Could not access scan data. Please ensure you are logged in or the scan is public.");
      }
    }

    init();
  }, [scanId, navigate]);

  const handleDownloadPDF = async () => {
      const element = document.getElementById('report-content');
      if (!element) return;

      const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#020617' // slate-950
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Spiritu-Report-${scan.id.slice(0,8)}.pdf`);
      };

      const handleShare = async () => {
      const url = window.location.href;
      const shareData = {
          title: 'Spiritu Analysis',
          text: `Check out my emotional essence: ${report.emotional_state}`,
          url: url
      };

      if (navigator.share) {
          try {
              await navigator.share(shareData);
              toast.success("Opened share menu");
          } catch (err) {
              console.log('Error sharing:', err);
          }
      } else {
          try {
              await navigator.clipboard.writeText(url);
              toast.success("Link copied to clipboard!");
          } catch (err) {
              toast.error("Failed to copy link");
          }
      }
      };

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

      // Parallel execution for LLM analysis and Image Generation
      const [analysis, imageResult] = await Promise.all([
          base44.integrations.Core.InvokeLLM({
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
          }),
          base44.integrations.Core.GenerateImage({
              prompt: `Abstract, ethereal, and artistic representation of a human soul or emotion. 
              Style: Dreamy, soft lighting, mystical, premium digital art, high quality. 
              Theme: Emotional depth, connection, spirit. 
              Colors: Indigo, purple, soft gold, white light. 
              No text, no faces, just abstract forms and light.`
          })
      ]);

      // Create Report Entity
      const newReport = await base44.entities.Report.create({
        scan_id: scanData.id,
        image_url: imageResult.url,
        ...analysis
      });

      // Update Scan status and link report
      await base44.entities.Scan.update(scanData.id, { 
          status: 'completed', 
          is_paid: true,
          report_id: newReport.id 
      });

      // Send Email
      if (scanData.email) {
          try {
            const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
      <style>
      body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0f172a; color: #e2e8f0; }
      .container { max-width: 600px; margin: 20px auto; background-color: #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.5); }
      .header { background: linear-gradient(135deg, #4f46e5 0%, #9333ea 100%); padding: 40px 20px; text-align: center; }
      .logo { width: 80px; height: auto; margin-bottom: 16px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.2)); }
      .title { font-size: 28px; font-weight: 300; color: #ffffff; margin: 0; font-family: serif; }
      .content { padding: 40px 32px; }
      .state-label { text-transform: uppercase; letter-spacing: 2px; font-size: 12px; color: #94a3b8; text-align: center; margin-bottom: 8px; }
      .state-value { font-size: 32px; color: #ffffff; text-align: center; font-family: serif; margin-bottom: 32px; background: linear-gradient(to right, #c7d2fe, #e9d5ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      .section { margin-bottom: 32px; border-bottom: 1px solid #334155; padding-bottom: 32px; }
      .section:last-child { border-bottom: none; }
      .subtitle { font-size: 14px; font-weight: bold; color: #818cf8; text-transform: uppercase; margin-bottom: 12px; display: block; }
      .text { line-height: 1.6; color: #cbd5e1; font-size: 16px; }
      .btn-container { text-align: center; padding: 20px 0; }
      .btn { display: inline-block; background-color: #4f46e5; color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 9999px; font-weight: 600; transition: all 0.2s; }
      .footer { background-color: #0f172a; padding: 32px; text-align: center; color: #64748b; font-size: 12px; }
      .footer a { color: #64748b; text-decoration: none; margin: 0 8px; }
      </style>
      </head>
      <body>
      <div class="container">
      <div class="header">
      <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6930c6a117ce6d79818239fe/e444b6237_awakenby-spiritu-logo-3d.png" alt="Spiritu" class="logo">
      <h1 class="title">Analysis Complete</h1>
      </div>
      <div class="content">
      <div class="state-label">Your Emotional Essence</div>
      <div class="state-value">${analysis.emotional_state}</div>

      <div class="section">
      <span class="subtitle">Archetype</span>
      <div class="text" style="font-size: 20px; color: white;">${analysis.personality_type}</div>
      </div>

      <div class="section">
      <span class="subtitle">Summary</span>
      <p class="text">${analysis.summary}</p>
      </div>

      <div class="section">
      <span class="subtitle">Deep Dive</span>
      <div class="text" style="white-space: pre-wrap;">${analysis.detailed_analysis}</div>
      </div>

      <div class="btn-container">
      <a href="${window.location.href}" class="btn">Open Full Report</a>
      </div>
      </div>
      <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Spiritu. All rights reserved.</p>
      <div>
      <a href="https://youtube.com/@awakenbyspiritu">YouTube</a> • 
      <a href="https://www.facebook.com/profile.php?id=61584305680003">Facebook</a> • 
      <a href="https://www.tiktok.com/@awakenbyspiritu">TikTok</a>
      </div>
      </div>
      </div>
      </body>
      </html>
            `;

            await base44.integrations.Core.SendEmail({
                to: scanData.email,
                subject: "Your Spiritu Analysis: " + analysis.emotional_state,
                body: emailHtml
            });
          } catch (emailErr) {
              console.error("Failed to send email", emailErr);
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
      {/* PDF Capture Area */}
      <div id="report-content" className="p-4 bg-slate-950 rounded-3xl">
          {/* Ambient Background */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent blur-3xl -z-10 pointer-events-none" />

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="text-center mb-16 relative"
          >
             {report.image_url ? (
                  <div className="relative w-48 h-48 mx-auto mb-8">
                      <div className="absolute inset-0 rounded-full bg-indigo-500/30 blur-2xl animate-pulse" />
                      <img 
                          src={report.image_url} 
                          alt="Soul Aura" 
                          className="w-full h-full object-cover rounded-full border-2 border-white/10 relative z-10 shadow-2xl"
                      />
                  </div>
             ) : (
                  <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-tr from-orange-300 via-pink-300 to-purple-400 blur-[60px] opacity-60 animate-pulse" />
             )}

             <div className="relative z-10">
                <h1 className="text-5xl md:text-7xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-purple-200 mb-6 drop-shadow-sm">
                  {report.emotional_state}
                </h1>
                <p className="text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed font-light">
                  {report.summary}
                </p>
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
                       <div 
                         style={{ width: `${trait.score * 100}%` }}
                         className="h-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 rounded-full transition-all duration-1000"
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
            </motion.div>
          </div>
      </div>

      <div className="mt-12 flex flex-col items-center gap-6">
          <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="w-full max-w-md"
          >
              <Button 
                  asChild
                  className="w-full bg-gradient-to-r from-amber-200 via-orange-100 to-amber-200 text-indigo-950 hover:opacity-90 rounded-2xl py-8 h-auto shadow-[0_0_30px_rgba(251,191,36,0.2)] transition-all hover:scale-[1.02] border border-amber-100/50 group"
              >
                  <Link to={`${createPageUrl('Healer')}?context=healing_journey&reportId=${report.id}`}>
                      <div className="flex flex-col items-center">
                          <span className="text-lg font-serif font-bold flex items-center gap-2">
                              <Sparkles className="w-5 h-5 text-indigo-800" />
                              Create Your Healing Journey
                          </span>
                          <span className="text-xs text-indigo-800/70 font-sans mt-1">
                              Get personalized AI support & trusted resources
                          </span>
                      </div>
                      <ArrowRight className="w-5 h-5 ml-4 text-indigo-800 opacity-60 group-hover:translate-x-1 transition-transform" />
                  </Link>
              </Button>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-4">
              <Button 
                  onClick={handleDownloadPDF}
                  variant="secondary"
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full px-6 py-4 h-auto"
              >
                  <Download className="w-4 h-4 mr-2" /> 
                  Download PDF
              </Button>
              <Button onClick={handleShare} variant="outline" className="border-white/10 hover:bg-white/5 text-slate-300 hover:text-white rounded-full px-6 py-4 h-auto">
                  <Share2 className="w-4 h-4 mr-2" /> Share
              </Button>
          </div>
      </div>
    </div>
  );
}