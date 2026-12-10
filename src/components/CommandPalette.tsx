import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  DocumentItem,
  ResearchItem,
  ProjectItem,
  ReportItem,
  KnowledgeItem,
  UserProfile,
  NavigationTab,
  UserRole,
} from '../types';
import {
  Search,
  FileText,
  Microscope,
  FolderKanban,
  FileCheck,
  BookOpen,
  User,
  PlusCircle,
  BarChart3,
  Bookmark,
  Settings,
  ArrowRight,
  Sparkles,
  Mail,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  documents: DocumentItem[];
  researchItems: ResearchItem[];
  projects: ProjectItem[];
  reports: ReportItem[];
  knowledgeItems: KnowledgeItem[];
  allUsers: UserProfile[];
  onSelectTab: (tab: NavigationTab) => void;
  onSelectDocument?: (id: string) => void;
  onSelectResearch?: (id: string) => void;
  onSelectProject?: (id: string) => void;
  onSelectReport?: (id: string) => void;
  onSelectKnowledge?: (id: string) => void;
  onTriggerAction?: (action: string) => void;
  userRole?: UserRole;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  documents,
  researchItems,
  projects,
  reports,
  knowledgeItems,
  allUsers,
  onSelectTab,
  onSelectDocument,
  onSelectResearch,
  onSelectProject,
  onSelectReport,
  onSelectKnowledge,
  onTriggerAction,
  userRole,
}) => {
  const [query, setQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<
    'all' | 'documents' | 'research' | 'projects' | 'reports' | 'knowledge' | 'people' | 'actions'
  >('all');
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener (CTRL+K / CMD+K and Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setFilterCategory('all');
    }
  }, [isOpen]);

  // Action commands requested in prompt
  const actionCommands = useMemo(
    () => [
      {
        id: 'act-new-research',
        title: 'New Research',
        subtitle: 'Launch a structured research workflow or literature review',
        icon: Microscope,
        handler: () => {
          onSelectTab('research');
          if (onTriggerAction) onTriggerAction('new-research');
        },
      },
      {
        id: 'act-upload-doc',
        title: 'Upload Document',
        subtitle: 'Add PDF, DOCX, TXT, CSV to institutional library',
        icon: FileText,
        handler: () => {
          onSelectTab('documents');
          if (onTriggerAction) onTriggerAction('upload-doc');
        },
      },
      {
        id: 'act-create-report',
        title: 'Create Report',
        subtitle: 'Generate structured policy brief or executive summary',
        icon: FileCheck,
        handler: () => {
          onSelectTab('reports');
          if (onTriggerAction) onTriggerAction('create-report');
        },
      },
      {
        id: 'act-new-project',
        title: 'New Project',
        subtitle: 'Charter and initialize an empirical research project',
        icon: FolderKanban,
        handler: () => {
          onSelectTab('projects');
          if (onTriggerAction) onTriggerAction('new-project');
        },
      },
      {
        id: 'act-search-knowledge',
        title: 'Search Knowledge',
        subtitle: 'Query the EAI Knowledge Centre with natural language RAG',
        icon: BookOpen,
        handler: () => {
          onSelectTab('knowledge');
        },
      },
      {
        id: 'act-analyze-dataset',
        title: 'Analyze Dataset',
        subtitle: 'Upload and evaluate descriptive statistics from CSV/XLSX',
        icon: BarChart3,
        handler: () => {
          onSelectTab('data-analysis');
        },
      },
      {
        id: 'act-open-library',
        title: 'Open Research Library',
        subtitle: 'Browse all saved dossiers, documents, and citations',
        icon: Bookmark,
        handler: () => {
          onSelectTab('research-library');
        },
      },
      {
        id: 'act-institutional-messaging',
        title: 'Institutional Messaging Dispatch',
        subtitle: 'Compose, verify, and dispatch formal correspondence and policy PDFs',
        icon: Mail,
        handler: () => {
          onSelectTab('institutional-messaging');
        },
      },
      {
        id: 'act-open-settings',
        title: userRole === 'administrator' ? 'Open Platform Settings' : 'Open Preferences',
        subtitle:
          userRole === 'administrator'
            ? 'Manage institutional accounts, AI orchestration, and security'
            : 'Customize visual theme, display options, and account permissions',
        icon: Settings,
        handler: () => {
          onSelectTab('settings');
        },
      },
    ],
    [onSelectTab, onTriggerAction, userRole]
  );

  // Search Results across all categories
  const filteredResults = useMemo(() => {
    const q = query.toLowerCase().trim();

    const matches: {
      type: 'actions' | 'documents' | 'research' | 'projects' | 'reports' | 'knowledge' | 'people';
      id: string;
      title: string;
      subtitle: string;
      badge?: string;
      onSelect: () => void;
    }[] = [];

    // Actions
    if (filterCategory === 'all' || filterCategory === 'actions') {
      actionCommands.forEach((act) => {
        if (!q || act.title.toLowerCase().includes(q) || act.subtitle.toLowerCase().includes(q)) {
          matches.push({
            type: 'actions',
            id: act.id,
            title: act.title,
            subtitle: act.subtitle,
            badge: 'Command',
            onSelect: () => {
              act.handler();
              onClose();
            },
          });
        }
      });
    }

    // Documents
    if (filterCategory === 'all' || filterCategory === 'documents') {
      documents.forEach((doc) => {
        if (
          !q ||
          doc.name.toLowerCase().includes(q) ||
          (doc.summary && doc.summary.toLowerCase().includes(q))
        ) {
          matches.push({
            type: 'documents',
            id: doc.id,
            title: doc.name,
            subtitle: `${doc.type} • Owner: ${doc.owner} • ${doc.accessLevel}`,
            badge: doc.type,
            onSelect: () => {
              onSelectTab('documents');
              if (onSelectDocument) onSelectDocument(doc.id);
              onClose();
            },
          });
        }
      });
    }

    // Research
    if (filterCategory === 'all' || filterCategory === 'research') {
      researchItems.forEach((res) => {
        if (
          !q ||
          res.title.toLowerCase().includes(q) ||
          res.topic.toLowerCase().includes(q) ||
          res.researchQuestion.toLowerCase().includes(q) ||
          (res.strategicPillar && res.strategicPillar.toLowerCase().includes(q))
        ) {
          matches.push({
            type: 'research',
            id: res.id,
            title: res.title,
            subtitle: `${res.strategicPillar ? `[${res.strategicPillar}] ` : ''}Topic: ${res.topic} • By ${res.authorName}`,
            badge: 'Research',
            onSelect: () => {
              onSelectTab('research');
              if (onSelectResearch) onSelectResearch(res.id);
              onClose();
            },
          });
        }
      });
    }

    // Projects
    if (filterCategory === 'all' || filterCategory === 'projects') {
      projects.forEach((prj) => {
        if (
          !q ||
          prj.name.toLowerCase().includes(q) ||
          prj.description.toLowerCase().includes(q) ||
          (prj.strategicPillar && prj.strategicPillar.toLowerCase().includes(q)) ||
          (prj.publicAdvocacyStatus && prj.publicAdvocacyStatus.toLowerCase().includes(q))
        ) {
          matches.push({
            type: 'projects',
            id: prj.id,
            title: prj.name,
            subtitle: `${prj.strategicPillar ? `[${prj.strategicPillar}] ` : ''}Lead: ${prj.researchLead} • Status: ${prj.status}`,
            badge: prj.status,
            onSelect: () => {
              onSelectTab('projects');
              if (onSelectProject) onSelectProject(prj.id);
              onClose();
            },
          });
        }
      });
    }

    // Reports
    if (filterCategory === 'all' || filterCategory === 'reports') {
      reports.forEach((rep) => {
        if (
          !q ||
          rep.title.toLowerCase().includes(q) ||
          rep.purpose.toLowerCase().includes(q) ||
          (rep.strategicPillar && rep.strategicPillar.toLowerCase().includes(q))
        ) {
          matches.push({
            type: 'reports',
            id: rep.id,
            title: rep.title,
            subtitle: `${rep.strategicPillar ? `[${rep.strategicPillar}] ` : ''}${rep.type} • Author: ${rep.author}`,
            badge: rep.type,
            onSelect: () => {
              onSelectTab('reports');
              if (onSelectReport) onSelectReport(rep.id);
              onClose();
            },
          });
        }
      });
    }

    // Knowledge
    if (filterCategory === 'all' || filterCategory === 'knowledge') {
      knowledgeItems.forEach((kno) => {
        if (
          !q ||
          kno.title.toLowerCase().includes(q) ||
          kno.abstract.toLowerCase().includes(q) ||
          kno.category.toLowerCase().includes(q)
        ) {
          matches.push({
            type: 'knowledge',
            id: kno.id,
            title: kno.title,
            subtitle: `${kno.code} • Category: ${kno.category} (${kno.year})`,
            badge: kno.category,
            onSelect: () => {
              onSelectTab('knowledge');
              if (onSelectKnowledge) onSelectKnowledge(kno.id);
              onClose();
            },
          });
        }
      });
    }

    // People
    if (filterCategory === 'all' || filterCategory === 'people') {
      allUsers.forEach((usr) => {
        if (
          !q ||
          usr.name.toLowerCase().includes(q) ||
          usr.role.toLowerCase().includes(q) ||
          usr.department.toLowerCase().includes(q)
        ) {
          matches.push({
            type: 'people',
            id: usr.id,
            title: usr.name,
            subtitle: `${usr.title} • ${usr.department} (${usr.role})`,
            badge: usr.role,
            onSelect: () => {
              onSelectTab('profile');
              onClose();
            },
          });
        }
      });
    }

    return matches;
  }, [
    query,
    filterCategory,
    actionCommands,
    documents,
    researchItems,
    projects,
    reports,
    knowledgeItems,
    allUsers,
    onSelectTab,
    onSelectDocument,
    onSelectResearch,
    onSelectProject,
    onSelectReport,
    onClose,
  ]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95"
        id="global-command-palette-modal"
      >
        {/* Top Search Input */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search documents, research, projects, knowledge..."
            className="flex-1 bg-transparent border-none outline-hidden text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-1.5 py-0.5"
            >
              Clear
            </button>
          )}
          <kbd className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
            ESC to close
          </kbd>
        </div>

        {/* Category Filters Pill Row */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 overflow-x-auto text-[11px]">
          {[
            { id: 'all', label: 'All Results' },
            { id: 'actions', label: 'Commands' },
            { id: 'documents', label: 'Documents' },
            { id: 'research', label: 'Research' },
            { id: 'projects', label: 'Projects' },
            { id: 'reports', label: 'Reports' },
            { id: 'knowledge', label: 'Knowledge' },
            { id: 'people', label: 'People' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCategory(cat.id as any)}
              className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap font-medium ${
                filterCategory === cat.id
                  ? 'bg-[#0F2137] text-white dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800/60">
          {filteredResults.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No matching records found for "{query}".
            </div>
          ) : (
            filteredResults.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={item.onSelect}
                className="group flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 truncate pr-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                    {item.type === 'actions' && <PlusCircle className="h-4 w-4 text-[#D49A3D]" />}
                    {item.type === 'documents' && <FileText className="h-4 w-4 text-blue-500" />}
                    {item.type === 'research' && <Microscope className="h-4 w-4 text-amber-500" />}
                    {item.type === 'projects' && <FolderKanban className="h-4 w-4 text-indigo-500" />}
                    {item.type === 'reports' && <FileCheck className="h-4 w-4 text-emerald-500" />}
                    {item.type === 'knowledge' && <BookOpen className="h-4 w-4 text-purple-500" />}
                    {item.type === 'people' && <User className="h-4 w-4 text-teal-500" />}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-[#0F2137] dark:group-hover:text-[#D49A3D]">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.badge && (
                    <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {item.badge}
                    </span>
                  )}
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Hint */}
        <div className="p-3 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Educate Africa Institute Research Index</span>
          <span>Press Enter to select</span>
        </div>
      </div>
    </div>
  );
};
