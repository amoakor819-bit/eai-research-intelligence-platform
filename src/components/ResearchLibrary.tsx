import React, { useState } from 'react';
import { KnowledgeItem, UserProfile } from '../types';
import {
  Library,
  BookOpen,
  Search,
  Download,
  Share2,
  Bookmark,
  CheckCircle2,
  FileText,
  Tag,
  Quote,
  ShieldCheck,
  ExternalLink,
  Copy,
  Eye,
  Filter,
} from 'lucide-react';

interface ResearchLibraryProps {
  currentUser: UserProfile;
  items: KnowledgeItem[];
}

export const ResearchLibrary: React.FC<ResearchLibraryProps> = ({
  currentUser,
  items,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<KnowledgeItem | null>(items[0] || null);
  const [citationFormat, setCitationFormat] = useState<'APA' | 'Harvard' | 'Chicago'>('APA');
  const [copiedCitation, setCopiedCitation] = useState(false);

  // Extract all unique tags
  const allTags = Array.from(new Set(items.flatMap((i) => i.tags)));

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.issuingBody.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = selectedTag === 'All' || item.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const getFormattedCitation = (item: KnowledgeItem, format: 'APA' | 'Harvard' | 'Chicago') => {
    switch (format) {
      case 'APA':
        return `${item.issuingBody}. (${item.year}). ${item.title} (EAI Reference: ${item.code}). Educate Africa Institute Press.`;
      case 'Harvard':
        return `${item.issuingBody}, ${item.year}. ${item.title}. Accra: Educate Africa Institute Publications.`;
      case 'Chicago':
        return `${item.issuingBody}. "${item.title}." EAI Institutional Monographs (${item.year}).`;
    }
  };

  const handleCopyCitation = () => {
    if (!selectedItem) return;
    navigator.clipboard.writeText(getFormattedCitation(selectedItem, citationFormat));
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  const handleDownloadDossier = (item: KnowledgeItem) => {
    const text = `# ${item.title}\n\nCode: ${item.code}\nIssuing Body: ${item.issuingBody} (${item.year})\nCategory: ${item.category}\n\n## Abstract\n${item.abstract}\n\n## Key Institutional Insights\n${(item.keyInsights || []).map((k) => `- ${k}`).join('\n')}\n\n## Formal Citation (${citationFormat})\n${getFormattedCitation(item, citationFormat)}\n`;
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.code}_${item.title.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="research-library-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              EAI Knowledge Repository
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">Curated Institutional Library</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Research & Policy Library
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Policy reform frameworks, social justice publications, education briefs, and published EAI advocacy papers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-mono">
            {items.length} Archival Publications
          </span>
        </div>
      </div>

      {/* Two-Column Layout: Left = Filter & Catalog List; Right = Reading Dossier & Citation Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Columns: Search, Tags, & List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search publications, code, or issuing body..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
              />
            </div>

            {/* Tag Filter Chips */}
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              <button
                type="button"
                onClick={() => setSelectedTag('All')}
                className={`text-[10px] px-2 py-0.5 rounded-md font-medium transition-colors ${
                  selectedTag === 'All'
                    ? 'bg-[#0F2137] text-white dark:bg-slate-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                All Topics
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-medium transition-colors ${
                    selectedTag === tag
                      ? 'bg-[#0F2137] text-white dark:bg-slate-700'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* List of Library Items */}
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#D49A3D] bg-amber-50/50 dark:bg-slate-800/80 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0F2137] dark:text-[#D49A3D] font-bold">
                      {item.code}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {item.category} • {item.year}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {item.abstract}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.issuingBody}</span>
                    <span className="font-mono">{item.citationsCount} citations</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 7 Columns: Reading View & Academic Citation Desk */}
        <div className="lg:col-span-7 space-y-4">
          {selectedItem ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
              {/* Item Header */}
              <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D] font-bold">
                      {selectedItem.code}
                    </span>
                    <span className="text-xs text-slate-400">Category: {selectedItem.category}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownloadDossier(selectedItem)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Dossier</span>
                  </button>
                </div>

                <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {selectedItem.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Issuing Body: <strong>{selectedItem.issuingBody}</strong> ({selectedItem.year})
                </p>
              </div>

              {/* Academic Abstract */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Executive Abstract
                </h3>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 text-xs sm:text-sm font-serif leading-relaxed text-slate-800 dark:text-slate-200">
                  {selectedItem.abstract}
                </div>
              </div>

              {/* Key Institutional Insights */}
              {selectedItem.keyInsights && selectedItem.keyInsights.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Grounded Institutional Insights
                  </h3>
                  <div className="space-y-2">
                    {selectedItem.keyInsights.map((ins, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2.5"
                      >
                        <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{ins}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Academic Citation Generator (APA, Harvard, Chicago) */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Quote className="h-4 w-4 text-[#D49A3D]" />
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Standard Citation Formats
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {(['APA', 'Harvard', 'Chicago'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setCitationFormat(fmt)}
                        className={`text-[10px] px-2 py-1 rounded-md font-semibold transition-colors ${
                          citationFormat === fmt
                            ? 'bg-[#0F2137] text-white dark:bg-slate-700'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {fmt} 7th
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  {getFormattedCitation(selectedItem, citationFormat)}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-400">
                    Complies with EAI Evidence & Research Integrity Standards
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCitation}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 text-xs font-medium flex items-center gap-1.5"
                  >
                    {copiedCitation ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Citation</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-500">
              Select a publication from the archive to inspect abstract and generate citations.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
