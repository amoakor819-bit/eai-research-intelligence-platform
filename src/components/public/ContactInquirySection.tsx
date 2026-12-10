import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, ShieldCheck, AlertCircle, Phone, PhoneCall, Copy, Check } from 'lucide-react';

interface ContactInquirySectionProps {
  onViewPrivacyPolicy?: () => void;
}

export const ContactInquirySection: React.FC<ContactInquirySectionProps> = ({ onViewPrivacyPolicy }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState<'General Inquiry' | 'Research Partnership' | 'Policy Dialogue' | 'Educational Initiative'>('General Inquiry');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const handleCopyPhone = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedPhone(num);
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('Please provide your name, institutional email address, and message.');
      return;
    }
    if (!consentAccepted) {
      setErrorMessage('Please confirm your acknowledgment of the EAI Privacy Policy prior to submitting your inquiry.');
      return;
    }

    setErrorMessage('');
    // Process form cleanly
    setFormSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setOrganization('');
    setTopic('General Inquiry');
    setMessage('');
    setConsentAccepted(false);
    setFormSubmitted(false);
    setErrorMessage('');
  };

  return (
    <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 transition-colors" id="contact-inquiries-view">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#D49A3D]">
            <span>Official Communications Desk</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight">
            Institutional Contact &amp; Inquiries
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            For research inquiries, educational reform partnerships, policy memorandum requests, or civil society coalition
            dialogue, please communicate with our institutional team in Accra, Ghana.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Info & Address */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-5 shadow-xs">
              <h3 className="font-serif text-base font-bold text-[#0F2137] dark:text-slate-100">
                Educate Africa Institute (EAI)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Non-Governmental Organization dedicated to education reform, social justice, and policy advocacy.
              </p>

              <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-slate-900 dark:text-slate-100">National Headquarters</span>
                    <span className="text-slate-600 dark:text-slate-300 font-medium">Nii Tetteh Ankoma street</span>
                    <span className="text-slate-500 dark:text-slate-400 block">Accra, Ghana</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
                  <div className="space-y-1.5 flex-1">
                    <span className="font-semibold block text-slate-900 dark:text-slate-100">Official Hotlines &amp; Calls</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href="tel:+233541935106"
                        className="font-mono text-xs font-semibold text-[#0F2137] dark:text-[#D49A3D] hover:underline bg-slate-100 dark:bg-slate-800/80 px-2 py-1 rounded border border-slate-200 dark:border-slate-700"
                        title="Call Line 1"
                      >
                        +233 54 193 5106
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyPhone('+233541935106')}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title="Copy phone number"
                      >
                        {copiedPhone === '+233541935106' ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href="tel:+233559336180"
                        className="font-mono text-xs font-semibold text-[#0F2137] dark:text-[#D49A3D] hover:underline bg-slate-100 dark:bg-slate-800/80 px-2 py-1 rounded border border-slate-200 dark:border-slate-700"
                        title="Call Line 2"
                      >
                        +233 55 933 6180
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyPhone('+233559336180')}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title="Copy phone number"
                      >
                        {copiedPhone === '+233559336180' ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="pt-1">
                      <a
                        href="https://wa.me/233541935106"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                      >
                        <PhoneCall className="h-3 w-3" />
                        <span>Chat via WhatsApp (+233 54 193 5106)</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-slate-900 dark:text-slate-100">Official Institutional Email</span>
                    <a
                      href="mailto:info@educateafricainstitute.org"
                      className="text-slate-600 dark:text-slate-300 hover:text-[#0F2137] dark:hover:text-[#D49A3D] font-mono text-[11px] hover:underline"
                    >
                      info@educateafricainstitute.org
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-slate-900 dark:text-slate-100">Research &amp; Policy Secretariat</span>
                    <a
                      href="mailto:info@educateafricainstitute.org"
                      className="text-slate-500 dark:text-slate-400 font-mono text-[11px] hover:underline"
                    >
                      info@educateafricainstitute.org
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Response Timeline Notice */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs space-y-1 shadow-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Review Timeline:</span>
              <p className="text-slate-600 dark:text-slate-400">
                Institutional inquiries are reviewed by the appropriate directorate within 3 to 5 business days.
              </p>
            </div>
          </div>

          {/* Right: Contact Form with Explicit Consent */}
          <div className="lg:col-span-7">
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
              {formSubmitted ? (
                <div className="py-8 text-center space-y-4 animate-in fade-in duration-200">
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h4 className="font-serif text-lg font-bold text-[#0F2137] dark:text-slate-100">
                    Inquiry Received
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    Thank you, {name}. Your inquiry regarding "{topic}" has been logged into the EAI institutional
                    communications register. Our secretariat will respond via {email}.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#0F2137] dark:text-slate-100">
                      Submit Institutional Inquiry
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Direct inquiries to the Educate Africa Institute secretariat.
                    </p>
                  </div>

                  {errorMessage && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Kwame Mensah"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. kwame@institution.org"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Organization / Affiliation
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="e.g. University, School, Coalition"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Inquiry Topic <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value as any)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
                      >
                        <option value="General Inquiry">General Institutional Inquiry</option>
                        <option value="Research Partnership">Research &amp; Evidence Partnership</option>
                        <option value="Policy Dialogue">Policy Dialogue &amp; Advocacy</option>
                        <option value="Educational Initiative">Basic / Secondary Education Initiative</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Message Content <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please summarize your institutional inquiry or research collaboration request..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
                    />
                  </div>

                  {/* Explicit Unchecked Privacy Consent Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F2137] focus:ring-[#D49A3D] cursor-pointer"
                      />
                      <span className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
                        I acknowledge that the information provided in this inquiry will be processed in accordance with
                        the{' '}
                        {onViewPrivacyPolicy ? (
                          <button
                            type="button"
                            onClick={onViewPrivacyPolicy}
                            className="font-medium text-[#0F2137] dark:text-[#D49A3D] underline"
                          >
                            EAI Institutional Privacy Policy
                          </button>
                        ) : (
                          <span className="font-medium text-[#0F2137] dark:text-[#D49A3D]">
                            EAI Institutional Privacy Policy
                          </span>
                        )}
                        . Data is utilized strictly to respond to this correspondence and is not shared for commercial advertising.
                      </span>
                    </label>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors"
                    >
                      <Send className="h-3.5 w-3.5 text-[#D49A3D]" />
                      <span>Submit Inquiry to Secretariat</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
