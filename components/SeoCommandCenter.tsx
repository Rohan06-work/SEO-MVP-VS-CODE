'use client';

import { startTransition, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { createProject, fetchProjects } from '@/services/projects';
import type { KeywordCluster, Project } from '@/models/types';
import { authenticatedFetch } from '@/lib/authenticatedFetch';
import PerformanceSnapshot from '@/components/dashboard/PerformanceSnapshot';
import styles from './SeoCommandCenter.module.css';

interface ScanResult {
  mode: 'website_audit' | 'seo_checker' | 'ai_readiness';
  score: number;
  pagesScanned: number;
  hasLlmsTxt: boolean;
  issues: string[];
  generatedAt: string;
}

interface ScanHistoryItem {
  id: string;
  scan_type: string;
  target_url: string;
  score: number;
  issues_count: number;
  created_at: string;
}

interface DraftVersion {
  id: string;
  savedAt: string;
  title: string;
  keyword: string;
  metaDescription: string;
  content: string;
  score: number;
}

interface DashboardOverview {
  plan: {
    slug: string;
    name: string;
    price: number;
    limits: {
      clusters: number;
      outlines: number;
      articles: number;
    };
  };
  usage: {
    clusters: number;
    outlines: number;
    articles: number;
  };
  counts: {
    projects: number;
    scans: number;
  };
}

interface WorkflowStep {
  id: string;
  title: string;
  detail: string;
  state: 'done' | 'active' | 'upcoming';
}

interface WorkflowGuide {
  id: string;
  title: string;
  criteria: string;
  done: boolean;
}

interface TaskCard {
  title: string;
  detail: string;
  action: string;
}

type EditorRailTab = 'seo' | 'ai' | 'publish';

interface GeneratedArticle {
  id: string;
  title: string;
  keyword: string;
  meta_description: string;
  content: string | null;
}

type IssuePriority = 'critical' | 'important' | 'nice';

interface PrioritizedIssue {
  text: string;
  priority: IssuePriority;
  reason: string;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getScoreTone(score: number) {
  if (score >= 80) {
    return {
      bg: '#ecfdf5',
      color: '#166534',
      border: '#86efac',
      label: 'Ready',
    };
  }

  if (score >= 60) {
    return {
      bg: '#fff7ed',
      color: '#9a3412',
      border: '#fdba74',
      label: 'Needs work',
    };
  }

  return {
    bg: '#fef2f2',
    color: '#991b1b',
    border: '#fca5a5',
    label: 'At risk',
  };
}

function formatScanMode(mode: string): string {
  return mode.replace(/_/g, ' ');
}

function createDownload(filename: string, mimeType: string, content: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function SeoCommandCenter() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectTopic, setNewProjectTopic] = useState('');
  const [projectCreateLoading, setProjectCreateLoading] = useState(false);
  const [projectCreateError, setProjectCreateError] = useState<string | null>(null);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);

  const [seedTopic, setSeedTopic] = useState('');
  const [clusters, setClusters] = useState<KeywordCluster[]>([]);
  const [clusterLoading, setClusterLoading] = useState(false);
  const [clusterError, setClusterError] = useState<string | null>(null);

  const [articleTitle, setArticleTitle] = useState('');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [content, setContent] = useState('');

  const [versions, setVersions] = useState<DraftVersion[]>([]);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [activeRailTab, setActiveRailTab] = useState<EditorRailTab>('seo');
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [draftLoading, setDraftLoading] = useState(false);
  const [activeClusterId, setActiveClusterId] = useState('');

  const [assistantPrompt, setAssistantPrompt] = useState('Improve this draft for SEO and readability.');
  const [assistantReply, setAssistantReply] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);

  const [scanUrl, setScanUrl] = useState('https://');
  const [scanMode, setScanMode] = useState<'website_audit' | 'seo_checker' | 'ai_readiness'>('website_audit');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [resolvedAuditIssues, setResolvedAuditIssues] = useState<Record<string, boolean>>({});
  const deferredContent = useDeferredValue(content);

  useEffect(() => {
    const next = window.localStorage.getItem('vibe-onboarding-dismissed') ?? window.localStorage.getItem('ag-onboarding-dismissed');
    setOnboardingDismissed(next === 'true');
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem('vibe-editor-draft') ?? window.localStorage.getItem('ag-editor-draft');
    if (!saved) {
      return;
    }

    try {
      const parsed = JSON.parse(saved) as {
        articleTitle?: string;
        primaryKeyword?: string;
        metaDescription?: string;
        content?: string;
        savedAt?: string;
      };

      setArticleTitle(parsed.articleTitle ?? '');
      setPrimaryKeyword(parsed.primaryKeyword ?? '');
      setMetaDescription(parsed.metaDescription ?? '');
      setContent(parsed.content ?? '');
      setLastSavedAt(parsed.savedAt ?? null);
    } catch {
      window.localStorage.removeItem('vibe-editor-draft');
      window.localStorage.removeItem('ag-editor-draft');
    }
  }, []);

  useEffect(() => {
    if (!articleTitle.trim() && !metaDescription.trim() && !content.trim() && !primaryKeyword.trim()) {
      return;
    }

    const timeout = window.setTimeout(() => {
      const savedAt = new Date().toISOString();
      window.localStorage.setItem(
        'vibe-editor-draft',
        JSON.stringify({
          articleTitle,
          primaryKeyword,
          metaDescription,
          content,
          savedAt,
        })
      );
      setLastSavedAt(savedAt);
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [articleTitle, content, metaDescription, primaryKeyword]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const shortcut = event.metaKey || event.ctrlKey;
      if (!shortcut) {
        return;
      }

      if (event.key === '.') {
        event.preventDefault();
        setRailCollapsed((current) => !current);
      }

      if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((current) => !current);
      }

      if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        setRailCollapsed(false);
        setActiveRailTab((current) => {
          if (current === 'seo') return 'ai';
          if (current === 'ai') return 'publish';
          return 'seo';
        });
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function loadOverview() {
    setOverviewLoading(true);
    try {
      const response = await authenticatedFetch('/api/dashboard/overview');
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as DashboardOverview;
      setOverview(data);
    } finally {
      setOverviewLoading(false);
    }
  }

  async function loadHistory() {
    const response = await authenticatedFetch('/api/seo/history?limit=8');
    if (!response.ok) {
      return;
    }
    const data = (await response.json()) as { scans?: ScanHistoryItem[] };
    setScanHistory(Array.isArray(data.scans) ? data.scans : []);
  }

  useEffect(() => {
    let mounted = true;

    async function loadProjects() {
      try {
        const list = await fetchProjects();
        if (!mounted) {
          return;
        }
        setProjects(list);
        if (list.length > 0) {
          setSelectedProjectId((current) => current || list[0].id);
        }
      } catch {
        if (mounted) {
          setProjects([]);
        }
      } finally {
        if (mounted) {
          setProjectsLoading(false);
        }
      }
    }

    void loadProjects();
    void loadHistory();
    void loadOverview();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedProjectId) {
      return;
    }
    const project = projects.find((item) => item.id === selectedProjectId);
    if (project) {
      setSeedTopic(project.seed_topic);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (clusters.length > 0 && !activeClusterId) {
      setActiveClusterId(clusters[0].id);
    }
  }, [activeClusterId, clusters]);

  const seoMetrics = useMemo(() => {
    const cleanContent = deferredContent.trim();
    const words = cleanContent ? cleanContent.split(/\s+/).length : 0;
    const keyword = primaryKeyword.trim().toLowerCase();
    const keywordRegex = keyword ? new RegExp(`\\b${escapeRegExp(keyword)}\\b`, 'gi') : null;
    const keywordMentions = keywordRegex ? cleanContent.match(keywordRegex)?.length ?? 0 : 0;
    const density = words > 0 ? (keywordMentions / words) * 100 : 0;
    const headingEstimate =
      (deferredContent.match(/^#{1,3}\s.+$/gm)?.length ?? 0) + (deferredContent.match(/<h[1-3]\b/gi)?.length ?? 0);

    let score = 100;
    if (articleTitle.trim().length < 40 || articleTitle.trim().length > 65) score -= 15;
    if (metaDescription.trim().length < 120 || metaDescription.trim().length > 160) score -= 15;
    if (words < 700) score -= 20;
    if (words > 2200) score -= 7;
    if (keyword && (density < 0.5 || density > 2.5)) score -= 20;
    if (headingEstimate < 4) score -= 10;
    if (keywordMentions === 0 && keyword) score -= 20;

    const suggestions: string[] = [];
    if (articleTitle.trim().length < 40 || articleTitle.trim().length > 65) {
      suggestions.push('Tighten the title to 40-65 characters so it fits better in search results.');
    }
    if (metaDescription.trim().length < 120 || metaDescription.trim().length > 160) {
      suggestions.push('Rewrite the meta description to land in the 120-160 character range.');
    }
    if (words < 700) {
      suggestions.push('Expand the draft with more depth, examples, and concrete takeaways.');
    }
    if (keyword && density < 0.5) {
      suggestions.push('Use the primary keyword a little more naturally in headings and core sections.');
    }
    if (keyword && density > 2.5) {
      suggestions.push('Reduce repeated keyword usage to avoid over-optimization.');
    }
    if (headingEstimate < 4) {
      suggestions.push('Add more sectional headings to improve scanning and topic coverage.');
    }

    return {
      words,
      keywordMentions,
      density,
      headingEstimate,
      score: clampScore(score),
      suggestions,
    };
  }, [articleTitle, deferredContent, metaDescription, primaryKeyword]);

  const scoreTone = getScoreTone(seoMetrics.score);
  const hasDraft = articleTitle.trim().length > 0 || content.trim().length > 0 || metaDescription.trim().length > 0;
  const publishReady = hasDraft && seoMetrics.score >= 80 && metaDescription.trim().length >= 120;

  const workflowSteps: WorkflowStep[] = [
    {
      id: 'research',
      title: 'Research',
      detail: clusters.length > 0 ? `${clusters.length} clusters ready` : 'Generate topic clusters',
      state: clusters.length > 0 ? 'done' : 'active',
    },
    {
      id: 'draft',
      title: 'Draft',
      detail: hasDraft ? 'Draft in progress' : 'Create the first article draft',
      state: hasDraft ? 'done' : clusters.length > 0 ? 'active' : 'upcoming',
    },
    {
      id: 'optimize',
      title: 'Optimize',
      detail: seoMetrics.score >= 80 ? 'Search-ready draft' : 'Fix top on-page issues',
      state: seoMetrics.score >= 80 ? 'done' : hasDraft ? 'active' : 'upcoming',
    },
    {
      id: 'publish',
      title: 'Publish',
      detail: publishReady ? 'Export or ship now' : 'Clear launch checklist first',
      state: publishReady ? 'active' : 'upcoming',
    },
  ];

  const workflowGuide: WorkflowGuide[] = [
    {
      id: 'topic',
      title: 'Topic',
      criteria: 'Seed topic selected',
      done: seedTopic.trim().length > 1,
    },
    {
      id: 'clusters',
      title: 'Clusters',
      criteria: 'At least one cluster generated',
      done: clusters.length > 0,
    },
    {
      id: 'outline',
      title: 'Outline',
      criteria: 'AI draft run from a selected cluster',
      done: hasDraft && clusters.length > 0,
    },
    {
      id: 'draft',
      title: 'Draft',
      criteria: 'Article body started',
      done: content.trim().length >= 120,
    },
    {
      id: 'optimize',
      title: 'Optimize',
      criteria: 'SEO score is 80+',
      done: seoMetrics.score >= 80,
    },
    {
      id: 'audit',
      title: 'Audit',
      criteria: 'Fresh audit exists',
      done: Boolean(scanResult || scanHistory.length > 0),
    },
    {
      id: 'export',
      title: 'Export',
      criteria: 'At least one export action completed',
      done: publishMessage !== null,
    },
  ];

  const completionPercent = Math.round(
    (workflowGuide.filter((stage) => stage.done).length / workflowGuide.length) * 100
  );

  const blockers = useMemo(() => {
    const next: string[] = [];
    if (!selectedProjectId) {
      next.push('Choose a mission so all generated assets map to one workflow.');
    }
    if (clusters.length === 0) {
      next.push('No clusters generated yet. Run keyword clustering before drafting.');
    }
    if (hasDraft && seoMetrics.score < 80) {
      next.push('Draft quality gate not met yet. Resolve critical SEO suggestions to pass stage.');
    }
    if (hasDraft && !(scanResult || scanHistory.length > 0)) {
      next.push('No audit evidence yet. Run a Website Audit or AI Readiness Scan before export.');
    }
    return next;
  }, [clusters.length, hasDraft, scanHistory.length, scanResult, selectedProjectId, seoMetrics.score]);

  const nextBestAction = useMemo(() => {
    if (projects.length === 0) return 'Create your first mission to activate the workflow engine.';
    if (!selectedProjectId) return 'Select a mission from Keyword Researcher.';
    if (clusters.length === 0) return 'Generate keyword clusters for the selected mission.';
    if (!hasDraft) return 'Create a full AI draft from the top cluster.';
    if (seoMetrics.score < 80) return 'Resolve one critical SEO issue and rerun score checks.';
    if (!scanResult && scanHistory.length === 0) return 'Run AI Readiness Scan to close audit stage.';
    if (!publishReady) return 'Complete publish checklist to unlock export confidence.';
    return 'Export markdown and ship the mission deliverable.';
  }, [clusters.length, hasDraft, projects.length, publishReady, scanHistory.length, scanResult, selectedProjectId, seoMetrics.score]);

  const prioritizedSeoIssues = useMemo<PrioritizedIssue[]>(() => {
    return seoMetrics.suggestions.map((text) => {
      const lowered = text.toLowerCase();
      if (lowered.includes('title') || lowered.includes('meta')) {
        return {
          text,
          priority: 'critical',
          reason: 'Directly impacts search snippet CTR and launch readiness.',
        };
      }
      if (lowered.includes('keyword') || lowered.includes('heading')) {
        return {
          text,
          priority: 'important',
          reason: 'Influences topical relevance and on-page structure.',
        };
      }
      return {
        text,
        priority: 'nice',
        reason: 'Improves depth and readability after core issues are fixed.',
      };
    });
  }, [seoMetrics.suggestions]);

  const groupedSeoIssues = useMemo(() => {
    return {
      critical: prioritizedSeoIssues.filter((issue) => issue.priority === 'critical'),
      important: prioritizedSeoIssues.filter((issue) => issue.priority === 'important'),
      nice: prioritizedSeoIssues.filter((issue) => issue.priority === 'nice'),
    };
  }, [prioritizedSeoIssues]);

  const openAuditIssues = useMemo(() => {
    if (!scanResult) {
      return [];
    }
    return scanResult.issues.filter((issue) => !resolvedAuditIssues[issue]);
  }, [resolvedAuditIssues, scanResult]);

  const taskCards: TaskCard[] = useMemo(() => {
    const tasks: TaskCard[] = [];

    if (projects.length === 0) {
      tasks.push({
        title: 'Create your first campaign',
        detail: 'Nothing else matters until the first project exists.',
        action: 'Start with a project and seed topic.',
      });
    }

    if (projects.length > 0 && clusters.length === 0) {
      tasks.push({
        title: 'Generate keyword clusters',
        detail: 'Research is the missing step blocking your draft workflow.',
        action: 'Use 1 cluster credit on the selected project.',
      });
    }

    if (clusters.length > 0 && !hasDraft) {
      tasks.push({
        title: 'Turn the best cluster into a draft',
        detail: 'You have research but no content in motion yet.',
        action: 'Use the editor to create title, meta, and opening sections.',
      });
    }

    if (hasDraft && seoMetrics.score < 80) {
      tasks.push({
        title: 'Resolve the top SEO blockers',
        detail: `Your draft is at ${seoMetrics.score}/100. The fastest lift is in the issue cards below.`,
        action: 'Send the top issue to AI and apply the rewrite.',
      });
    }

    if (hasDraft && scanHistory.length === 0) {
      tasks.push({
        title: 'Run an AI-readiness scan',
        detail: 'Make sure the content and site structure are visible to answer engines.',
        action: 'Start with the AI Readiness Scan in the right rail.',
      });
    }

    if (publishReady) {
      tasks.push({
        title: 'Export and ship this draft',
        detail: 'The content is strong enough to move into publishing.',
        action: 'Use Publish Hub to download Markdown or HTML.',
      });
    }

    return tasks.slice(0, 4);
  }, [clusters.length, hasDraft, projects.length, publishReady, scanHistory.length, seoMetrics.score]);

  const onboardingItems = [
    { id: 'project', label: 'Create a project', done: projects.length > 0 },
    { id: 'cluster', label: 'Generate clusters', done: clusters.length > 0 },
    { id: 'draft', label: 'Start a draft', done: hasDraft },
    { id: 'scan', label: 'Run a scan', done: scanHistory.length > 0 || scanResult !== null },
    { id: 'publish', label: 'Export a final draft', done: publishMessage !== null },
  ];

  function pushPromptToAssistant(prompt: string) {
    setAssistantPrompt(prompt);
    setAssistantReply('');
    setAssistantError(null);
    setRailCollapsed(false);
    setActiveRailTab('ai');
  }

  async function handleCreateQuickMission() {
    const trimmedName = newProjectName.trim();
    const trimmedTopic = newProjectTopic.trim();

    if (trimmedName.length < 2 || trimmedTopic.length < 2) {
      setProjectCreateError('Add a mission name and seed topic to continue.');
      return;
    }

    setProjectCreateLoading(true);
    setProjectCreateError(null);
    setClusterError(null);

    try {
      const project = await createProject(trimmedName, trimmedTopic);
      setProjects((current) => [project, ...current]);
      setSelectedProjectId(project.id);
      setSeedTopic(project.seed_topic);
      setNewProjectName('');
      setNewProjectTopic('');
      await loadOverview();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to create mission.';
      if (message.toLowerCase().includes('relation') || message.toLowerCase().includes('does not exist')) {
        setProjectCreateError('Project table is not ready in Supabase yet. Run migrations and try again.');
      } else {
        setProjectCreateError(message);
      }
    } finally {
      setProjectCreateLoading(false);
    }
  }

  async function handleGenerateFullDraft(cluster?: KeywordCluster) {
    const targetCluster = cluster ?? clusters.find((item) => item.id === activeClusterId) ?? clusters[0];
    if (!selectedProjectId || !targetCluster?.id) {
      setClusterError('Generate clusters first, then create a draft from one of them.');
      return;
    }

    setDraftLoading(true);
    setClusterError(null);
    setAssistantError(null);

    try {
      const outlineResponse = await authenticatedFetch('/api/ai/outlines', {
        method: 'POST',
        body: JSON.stringify({
          projectId: selectedProjectId,
          clusterId: targetCluster.id,
          keyword: targetCluster.primary_keyword,
        }),
      });

      const outlinePayload = (await outlineResponse.json()) as GeneratedArticle & { error?: string };
      if (!outlineResponse.ok) {
        throw new Error(outlinePayload.error || 'Unable to create the article outline.');
      }

      const articleResponse = await authenticatedFetch('/api/ai/content', {
        method: 'POST',
        body: JSON.stringify({
          articleId: outlinePayload.id,
        }),
      });

      const articlePayload = (await articleResponse.json()) as GeneratedArticle & { error?: string };
      if (!articleResponse.ok) {
        throw new Error(articlePayload.error || 'Unable to create the full article draft.');
      }

      startTransition(() => {
        setArticleTitle(articlePayload.title);
        setPrimaryKeyword(articlePayload.keyword);
        setMetaDescription(articlePayload.meta_description);
        setContent(articlePayload.content ?? '');
        setPublishMessage('AI draft generated and loaded into the editor.');
        setRailCollapsed(false);
        setActiveRailTab('seo');
      });

      await loadOverview();
    } catch (error: unknown) {
      setAssistantError(error instanceof Error ? error.message : 'Unable to generate a draft.');
      setActiveRailTab('ai');
      setRailCollapsed(false);
    } finally {
      setDraftLoading(false);
      setCommandOpen(false);
    }
  }

  async function handleGenerateClusters() {
    setClusterLoading(true);
    setClusterError(null);

    try {
      const response = await authenticatedFetch('/api/ai/clusters', {
        method: 'POST',
        body: JSON.stringify({
          projectId: selectedProjectId,
          seedTopic,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to generate keyword clusters.');
      }

      const nextClusters = Array.isArray(data) ? (data as KeywordCluster[]) : [];
      setClusters(nextClusters);

      if (nextClusters.length > 0) {
        const first = nextClusters[0];
        setPrimaryKeyword(first.primary_keyword || primaryKeyword);
        if (!articleTitle.trim()) {
          setArticleTitle(first.suggested_title || articleTitle);
        }
      }

      void loadOverview();
    } catch (error: unknown) {
      setClusterError(error instanceof Error ? error.message : 'Unable to generate clusters.');
    } finally {
      setClusterLoading(false);
    }
  }

  async function handleAssistant() {
    setAssistantLoading(true);
    setAssistantError(null);

    try {
      const response = await authenticatedFetch('/api/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({
          projectId: selectedProjectId || undefined,
          prompt: assistantPrompt,
          title: articleTitle,
          keyword: primaryKeyword,
          content,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok) {
        throw new Error(data?.error || 'Assistant failed to respond.');
      }

      setAssistantReply(data.reply || 'No response generated.');
    } catch (error: unknown) {
      setAssistantError(error instanceof Error ? error.message : 'Assistant failed to respond.');
    } finally {
      setAssistantLoading(false);
    }
  }

  async function handleScan() {
    setScanLoading(true);
    setScanError(null);

    try {
      const response = await authenticatedFetch('/api/seo/audit', {
        method: 'POST',
        body: JSON.stringify({
          url: scanUrl,
          mode: scanMode,
        }),
      });

      const data = (await response.json()) as ScanResult & { error?: string };
      if (!response.ok) {
        throw new Error(data?.error || 'Scan failed.');
      }

      setScanResult(data);
      setResolvedAuditIssues({});
      await Promise.all([loadHistory(), loadOverview()]);
    } catch (error: unknown) {
      setScanError(error instanceof Error ? error.message : 'Scan failed.');
    } finally {
      setScanLoading(false);
    }
  }

  function markAuditIssueResolved(issue: string) {
    setResolvedAuditIssues((current) => ({
      ...current,
      [issue]: true,
    }));
  }

  function saveVersion() {
    const next: DraftVersion = {
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
      title: articleTitle,
      keyword: primaryKeyword,
      metaDescription,
      content,
      score: seoMetrics.score,
    };

    setVersions((current) => [next, ...current].slice(0, 12));
  }

  function restoreVersion(version: DraftVersion) {
    setArticleTitle(version.title);
    setPrimaryKeyword(version.keyword);
    setMetaDescription(version.metaDescription);
    setContent(version.content);
  }

  function dismissOnboarding() {
    setOnboardingDismissed(true);
    window.localStorage.setItem('vibe-onboarding-dismissed', 'true');
  }

  function useAssistantReplyInDraft() {
    if (!assistantReply.trim()) {
      return;
    }

    startTransition(() => {
      setContent(assistantReply);
      setActiveRailTab('seo');
    });
  }

  function exportMarkdown() {
    const body = [
      `# ${articleTitle || 'Untitled Draft'}`,
      '',
      `Primary keyword: ${primaryKeyword || 'Not set'}`,
      '',
      `Meta description: ${metaDescription || 'Not set'}`,
      '',
      content || 'No draft content yet.',
    ].join('\n');

    createDownload('antigravity-draft.md', 'text/markdown;charset=utf-8', body);
    setPublishMessage('Markdown export is ready.');
  }

  function exportHtml() {
    const html = [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '  <meta charset="utf-8" />',
      `  <title>${articleTitle || 'Untitled Draft'}</title>`,
      `  <meta name="description" content="${metaDescription.replace(/"/g, '&quot;')}" />`,
      '</head>',
      '<body>',
      `  <article><h1>${articleTitle || 'Untitled Draft'}</h1><p><strong>Primary keyword:</strong> ${primaryKeyword || 'Not set'}</p><pre>${content || 'No draft content yet.'}</pre></article>`,
      '</body>',
      '</html>',
    ].join('\n');

    createDownload('antigravity-draft.html', 'text/html;charset=utf-8', html);
    setPublishMessage('HTML export is ready.');
  }

  function exportBrief() {
    const payload = JSON.stringify(
      {
        title: articleTitle,
        primaryKeyword,
        metaDescription,
        seedTopic,
        score: seoMetrics.score,
        suggestions: seoMetrics.suggestions,
        latestScan: scanResult,
      },
      null,
      2
    );

    createDownload('antigravity-brief.json', 'application/json;charset=utf-8', payload);
    setPublishMessage('Brief package exported.');
  }

  const primaryUsage = overview?.usage;
  const plan = overview?.plan;
  const selectedProject = projects.find((project) => project.id === selectedProjectId);
  const activeMissions = overview?.counts.projects ?? projects.length;
  const openOptimizationPressure =
    groupedSeoIssues.critical.length + groupedSeoIssues.important.length + openAuditIssues.length;
  const previousScanScore =
    scanHistory.length > 1 ? scanHistory[1].score : scanHistory.length === 1 ? scanHistory[0].score : seoMetrics.score;
  const scoreChange = Math.round(seoMetrics.score - previousScanScore);
  const missionName = selectedProject?.name ?? 'Untitled Mission';
  const missionStatus: 'Generating' | 'Active' | 'Ready' =
    draftLoading || clusterLoading || scanLoading ? 'Generating' : publishReady ? 'Ready' : 'Active';
  const missionArticlesCount = primaryUsage?.articles ?? 0;
  const auditUrl = scanHistory[0]?.target_url ?? scanUrl;
  const auditIssuesFound = scanResult ? scanResult.issues.length : 0;
  const commandItems = [
    {
      id: 'generate-clusters',
      label: 'Generate keyword clusters',
      description: 'Use 1 cluster credit on the selected project.',
      run: () => {
        void handleGenerateClusters();
        setCommandOpen(false);
      },
    },
    {
      id: 'generate-draft',
      label: 'Create full AI draft',
      description: 'Generate outline + article from the current cluster.',
      run: () => {
        void handleGenerateFullDraft();
      },
    },
    {
      id: 'run-scan',
      label: 'Run AI readiness scan',
      description: 'Audit the current URL and refresh scan history.',
      run: () => {
        setScanMode('ai_readiness');
        void handleScan();
        setCommandOpen(false);
      },
    },
    {
      id: 'save-snapshot',
      label: 'Save version snapshot',
      description: 'Capture the current draft state before more AI edits.',
      run: () => {
        saveVersion();
        setCommandOpen(false);
      },
    },
    {
      id: 'export-markdown',
      label: 'Export markdown',
      description: 'Download the current draft as markdown.',
      run: () => {
        exportMarkdown();
        setCommandOpen(false);
      },
    },
  ].filter((item) => {
    const haystack = `${item.label} ${item.description}`.toLowerCase();
    return haystack.includes(commandQuery.trim().toLowerCase());
  });

  return (
    <div className={styles.root}>
      {commandOpen ? (
        <div className={styles.commandOverlay} onClick={() => setCommandOpen(false)}>
          <div className={styles.commandPalette} onClick={(event) => event.stopPropagation()}>
            <input
              autoFocus
              className={styles.commandInput}
              value={commandQuery}
              onChange={(event) => setCommandQuery(event.target.value)}
              placeholder="Search actions like generate draft, run scan, export..."
            />
            <div className={styles.commandList}>
              {commandItems.map((item) => (
                <button key={item.id} className={styles.commandItem} onClick={item.run}>
                  <strong>{item.label}</strong>
                  <span>{item.description}</span>
                </button>
              ))}
              {commandItems.length === 0 ? <p className={styles.muted}>No matching actions.</p> : null}
            </div>
          </div>
        </div>
      ) : null}

      <section className={styles.hero}>
        <div className={styles.heroTop}>
          <div>
            <p className={styles.eyebrow}>Vibe SEO Command Center</p>
            <h1 className={styles.title}>SEO Content Operating System</h1>
            <p className={styles.subtitle}>
              Run one guided mission from topic to publish: cluster, draft, optimize, audit, and ship with confidence.
            </p>
          </div>
          <div className={styles.planPill}>
            <span>{overviewLoading ? 'Loading plan...' : `Plan: ${plan?.name ?? 'Starter'}`}</span>
            <span>{plan ? `$${plan.price}/mo` : ''}</span>
          </div>
        </div>
        <div className={styles.heroActions}>
          <button className={styles.button} onClick={() => setCommandOpen(true)}>
            Open Command Palette
          </button>
          <button className={styles.buttonGhost} onClick={() => setActiveRailTab('publish')}>
            Jump to Publish
          </button>
        </div>

        <div className={styles.stats}>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Projects</p>
            <p className={styles.statValue}>{overview?.counts.projects ?? projects.length}</p>
          </article>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Live SEO Score</p>
            <p className={styles.statValue}>{seoMetrics.score}/100</p>
          </article>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Scans Logged</p>
            <p className={styles.statValue}>{overview?.counts.scans ?? scanHistory.length}</p>
          </article>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Mission Completion</p>
            <p className={styles.statValue}>{completionPercent}%</p>
          </article>
        </div>
      </section>

      <PerformanceSnapshot
        missionScore={seoMetrics.score}
        activeMissions={activeMissions}
        openOptimizationPressure={openOptimizationPressure}
        scoreChange={scoreChange}
        missionName={missionName}
        missionStatus={missionStatus}
        missionArticlesCount={missionArticlesCount}
        auditUrl={auditUrl}
        auditIssuesFound={auditIssuesFound}
        onFixWithAi={() => {
          const topIssue = openAuditIssues[0] ?? scanResult?.issues[0];
          if (topIssue) {
            pushPromptToAssistant(
              `Create an implementation-ready fix for this SEO audit issue: ${topIssue}\n\nCurrent draft:\n${content}`
            );
          } else {
            pushPromptToAssistant(
              `Review this content for SEO issues and propose prioritized fixes.\n\nTitle: ${articleTitle}\nKeyword: ${primaryKeyword}\nContent:\n${content}`
            );
          }
        }}
      />

      <section className={styles.todayGrid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>Today</h2>
              <p className={styles.cardSubtitle}>The shortest path to a launch-ready draft.</p>
            </div>
          </div>
          <div className={styles.taskGrid}>
            {taskCards.length === 0 ? (
              <article className={styles.taskCard}>
                <p className={styles.taskTitle}>You are in a good spot</p>
                <p className={styles.taskDetail}>The core workflow is moving. Export the draft or run one more QA pass.</p>
                <p className={styles.taskAction}>Use Publish Hub on the right.</p>
              </article>
            ) : (
              taskCards.map((task) => (
                <article key={task.title} className={styles.taskCard}>
                  <p className={styles.taskTitle}>{task.title}</p>
                  <p className={styles.taskDetail}>{task.detail}</p>
                  <p className={styles.taskAction}>{task.action}</p>
                </article>
              ))
            )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>Usage Pulse</h2>
              <p className={styles.cardSubtitle}>Keep credits visible at the moment decisions happen.</p>
            </div>
          </div>
          <div className={styles.usageList}>
            <div className={styles.usageRow}>
              <span>Cluster credits</span>
              <strong>{primaryUsage ? `${primaryUsage.clusters}/${plan?.limits.clusters ?? 0}` : '--'}</strong>
            </div>
            <div className={styles.usageRow}>
              <span>Outline credits</span>
              <strong>{primaryUsage ? `${primaryUsage.outlines}/${plan?.limits.outlines ?? 0}` : '--'}</strong>
            </div>
            <div className={styles.usageRow}>
              <span>Article credits</span>
              <strong>{primaryUsage ? `${primaryUsage.articles}/${plan?.limits.articles ?? 0}` : '--'}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.cardTitle}>Workflow</h2>
            <p className={styles.cardSubtitle}>A simple staged path so users do not have to guess what comes next.</p>
          </div>
        </div>
        <div className={styles.workflowRail}>
          {workflowSteps.map((step) => (
            <article
              key={step.id}
              className={`${styles.workflowStep} ${
                step.state === 'done' ? styles.workflowDone : step.state === 'active' ? styles.workflowActive : styles.workflowUpcoming
              }`}
            >
              <span className={styles.workflowBadge}>{step.state === 'done' ? 'Done' : step.state === 'active' ? 'Now' : 'Later'}</span>
              <p className={styles.workflowTitle}>{step.title}</p>
              <p className={styles.workflowDetail}>{step.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.cardTitle}>Mission Control</h2>
            <p className={styles.cardSubtitle}>Stage-gated progress with one clear action to move the mission forward.</p>
          </div>
          <span className={styles.costPill}>{completionPercent}% complete</span>
        </div>

        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${completionPercent}%` }} />
        </div>

        <div className={styles.workflowRail}>
          {workflowGuide.map((stage) => (
            <article key={stage.id} className={`${styles.workflowStep} ${stage.done ? styles.workflowDone : styles.workflowUpcoming}`}>
              <span className={styles.workflowBadge}>{stage.done ? 'Done' : 'Open'}</span>
              <p className={styles.workflowTitle}>{stage.title}</p>
              <p className={styles.workflowDetail}>{stage.criteria}</p>
            </article>
          ))}
        </div>

        <div className={styles.controlGrid}>
          <article className={styles.taskCard}>
            <p className={styles.taskTitle}>Next Best Action</p>
            <p className={styles.taskDetail}>{nextBestAction}</p>
          </article>
          <article className={styles.taskCard}>
            <p className={styles.taskTitle}>Blockers</p>
            {blockers.length === 0 ? (
              <p className={styles.taskDetail}>No blocking issues detected. Mission is ready for completion work.</p>
            ) : (
              <ul className={styles.blockerList}>
                {blockers.map((blocker) => (
                  <li key={blocker}>{blocker}</li>
                ))}
              </ul>
            )}
          </article>
        </div>
      </section>

      {!onboardingDismissed ? (
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>First Campaign Checklist</h2>
              <p className={styles.cardSubtitle}>A lightweight onboarding path that gets the first result shipped.</p>
            </div>
            <button className={styles.buttonGhost} onClick={dismissOnboarding}>
              Dismiss
            </button>
          </div>
          <div className={styles.checklist}>
            {onboardingItems.map((item) => (
              <div key={item.id} className={styles.checkRow}>
                <span className={item.done ? styles.checkDone : styles.checkOpen}>{item.done ? 'Complete' : 'Open'}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className={styles.mainGrid}>
        <div className={styles.leftCol}>
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Keyword Researcher</h2>
                <p className={styles.cardSubtitle}>Generate a focused content plan before writing.</p>
              </div>
              <span className={styles.costPill}>Cost: 1 cluster credit</span>
            </div>

            {projects.length === 0 && !projectsLoading ? (
              <div className={styles.quickStartPanel}>
                <p className={styles.quickStartTitle}>Create your first mission to unlock all workflow actions</p>
                <div className={styles.grid2}>
                  <label className={styles.label}>
                    Mission Name
                    <input
                      className={styles.input}
                      value={newProjectName}
                      onChange={(event) => setNewProjectName(event.target.value)}
                      placeholder="e.g., B2B SEO Growth Sprint"
                    />
                  </label>
                  <label className={styles.label}>
                    Seed Topic
                    <input
                      className={styles.input}
                      value={newProjectTopic}
                      onChange={(event) => setNewProjectTopic(event.target.value)}
                      placeholder="e.g., SEO for SaaS onboarding"
                    />
                  </label>
                </div>
                <div className={styles.buttonRow}>
                  <button className={styles.button} onClick={handleCreateQuickMission} disabled={projectCreateLoading}>
                    {projectCreateLoading ? 'Creating mission...' : 'Create Mission'}
                  </button>
                </div>
                {projectCreateError ? <p className={styles.muted}>{projectCreateError}</p> : null}
              </div>
            ) : null}

            <div className={styles.grid2}>
              <label className={styles.label}>
                Project
                <select
                  className={styles.select}
                  value={selectedProjectId}
                  onChange={(event) => setSelectedProjectId(event.target.value)}
                  disabled={projectsLoading || projects.length === 0}
                >
                  {projects.length === 0 ? <option value="">No projects</option> : null}
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.label}>
                Seed Topic
                <input
                  className={styles.input}
                  value={seedTopic}
                  onChange={(event) => setSeedTopic(event.target.value)}
                  placeholder="e.g., B2B SEO for SaaS"
                />
              </label>
            </div>

            <div className={styles.buttonRow}>
              <button className={styles.button} onClick={handleGenerateClusters} disabled={!selectedProjectId || clusterLoading}>
                {clusterLoading ? 'Generating clusters...' : 'Generate Clusters'}
              </button>
              <button className={styles.buttonGhost} onClick={() => void handleGenerateFullDraft()} disabled={draftLoading || clusters.length === 0}>
                {draftLoading ? 'Generating draft...' : 'Create Full AI Draft'}
              </button>
            </div>

            {clusterError ? <p className={styles.muted}>{clusterError}</p> : null}

            <ul className={styles.listCompact} style={{ marginTop: '0.8rem' }}>
              {clusters.slice(0, 5).map((cluster) => (
                <li key={cluster.id || cluster.primary_keyword} className={styles.historyItem}>
                  <p className={styles.historyHead}>
                    <span>{cluster.suggested_title}</span>
                    <span>{cluster.intent}</span>
                  </p>
                  <p className={styles.historyMeta}>Primary keyword: {cluster.primary_keyword}</p>
                  <div className={styles.inlineActions}>
                    <button
                      className={styles.linkButton}
                      onClick={() => {
                        setArticleTitle(cluster.suggested_title);
                        setPrimaryKeyword(cluster.primary_keyword);
                        setActiveClusterId(cluster.id);
                      }}
                    >
                      Use in draft
                    </button>
                    <button className={styles.linkButton} onClick={() => void handleGenerateFullDraft(cluster)}>
                      Generate AI draft
                    </button>
                  </div>
                </li>
              ))}
              {clusters.length === 0 ? <li className={styles.muted}>No clusters generated yet.</li> : null}
            </ul>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Real-Time SEO Editor</h2>
                <p className={styles.cardSubtitle}>Write in one pane and keep SEO, AI, and publish actions in the same working surface.</p>
              </div>
              <div className={styles.editorHeaderActions}>
                <span
                  className={styles.scoreBadge}
                  style={{
                    background: scoreTone.bg,
                    color: scoreTone.color,
                    borderColor: scoreTone.border,
                  }}
                >
                  {scoreTone.label} {seoMetrics.score}/100
                </span>
                <button className={styles.buttonGhost} onClick={() => setRailCollapsed((current) => !current)}>
                  {railCollapsed ? 'Open rail' : 'Focus mode'}
                </button>
              </div>
            </div>
            <div className={styles.editorStatusBar}>
              <span>{lastSavedAt ? `Autosaved ${new Date(lastSavedAt).toLocaleTimeString()}` : 'Autosave is on'}</span>
              <span>Shortcuts: `Ctrl/Cmd + .` focus mode, `Ctrl/Cmd + J` cycle rail</span>
            </div>

            <div className={`${styles.editorLayout} ${railCollapsed ? styles.editorLayoutCollapsed : ''}`}>
              <div className={styles.editorMain}>
                <div className={styles.grid2}>
                  <label className={styles.label}>
                    Article Title
                    <input
                      className={styles.input}
                      value={articleTitle}
                      onChange={(event) => setArticleTitle(event.target.value)}
                      placeholder="Compelling, keyword-aware title"
                    />
                  </label>

                  <label className={styles.label}>
                    Primary Keyword
                    <input
                      className={styles.input}
                      value={primaryKeyword}
                      onChange={(event) => setPrimaryKeyword(event.target.value)}
                      placeholder="Target keyword"
                    />
                  </label>
                </div>

                <label className={styles.label} style={{ marginTop: '0.7rem' }}>
                  Meta Description
                  <input
                    className={styles.input}
                    value={metaDescription}
                    onChange={(event) => setMetaDescription(event.target.value)}
                    placeholder="120-160 character summary"
                  />
                </label>

                <label className={styles.label} style={{ marginTop: '0.7rem' }}>
                  Content Draft
                  <textarea
                    className={`${styles.textarea} ${styles.editorTextarea}`}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Write your content here. Use markdown headings (#, ##) for structure."
                  />
                </label>

                <div className={styles.metricGrid}>
                  <article className={styles.metric}>
                    <p className={styles.metricLabel}>Word Count</p>
                    <p className={styles.metricValue}>{seoMetrics.words}</p>
                  </article>
                  <article className={styles.metric}>
                    <p className={styles.metricLabel}>Keyword Mentions</p>
                    <p className={styles.metricValue}>{seoMetrics.keywordMentions}</p>
                  </article>
                  <article className={styles.metric}>
                    <p className={styles.metricLabel}>Density</p>
                    <p className={styles.metricValue}>{seoMetrics.density.toFixed(2)}%</p>
                  </article>
                </div>

                <div className={styles.buttonRow}>
                  <button className={styles.buttonAlt} onClick={saveVersion}>
                    Save Version Snapshot
                  </button>
                </div>
              </div>

              <aside className={styles.editorRail}>
                <div className={styles.railTabs}>
                  <button
                    className={`${styles.railTab} ${activeRailTab === 'seo' ? styles.railTabActive : ''}`}
                    onClick={() => setActiveRailTab('seo')}
                  >
                    SEO
                  </button>
                  <button
                    className={`${styles.railTab} ${activeRailTab === 'ai' ? styles.railTabActive : ''}`}
                    onClick={() => setActiveRailTab('ai')}
                  >
                    AI
                  </button>
                  <button
                    className={`${styles.railTab} ${activeRailTab === 'publish' ? styles.railTabActive : ''}`}
                    onClick={() => setActiveRailTab('publish')}
                  >
                    Publish
                  </button>
                </div>

                {activeRailTab === 'seo' ? (
                  <div className={styles.railPanel}>
                    <p className={styles.railTitle}>Action-first SEO fixes</p>
                    {seoMetrics.suggestions.length === 0 ? (
                      <div className={styles.issueGrid}>
                        <article className={styles.issueCard}>
                          <p className={styles.issueTitle}>This draft is structurally healthy</p>
                          <p className={styles.issueDetail}>Keep refining clarity and examples, then move to publish or scan.</p>
                        </article>
                      </div>
                    ) : (
                      <>
                        {(['critical', 'important', 'nice'] as IssuePriority[]).map((priority) => {
                          const issues = groupedSeoIssues[priority];
                          if (issues.length === 0) {
                            return null;
                          }

                          return (
                            <div key={priority} className={styles.issueGroup}>
                              <p className={styles.issueGroupLabel}>
                                {priority === 'critical'
                                  ? 'Critical'
                                  : priority === 'important'
                                  ? 'Important'
                                  : 'Nice to have'}
                              </p>
                              <div className={styles.issueGrid}>
                                {issues.map((issue) => (
                                  <article key={issue.text} className={styles.issueCard}>
                                    <p className={styles.issueTitle}>{issue.text}</p>
                                    <p className={styles.issueDetail}>{issue.reason}</p>
                                    <div className={styles.inlineActions}>
                                      <button
                                        className={styles.linkButton}
                                        onClick={() =>
                                          pushPromptToAssistant(
                                            `Rewrite this draft to fix the following SEO issue: ${issue.text}\n\nTitle: ${articleTitle}\nKeyword: ${primaryKeyword}\nContent:\n${content}`
                                          )
                                        }
                                      >
                                        Fix with AI
                                      </button>
                                    </div>
                                  </article>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </div>
                ) : null}

                {activeRailTab === 'ai' ? (
                  <div className={styles.railPanel}>
                    <p className={styles.railTitle}>AI assistant</p>
                    <label className={styles.label}>
                      Prompt
                      <textarea
                        className={styles.textarea}
                        style={{ minHeight: '120px' }}
                        value={assistantPrompt}
                        onChange={(event) => setAssistantPrompt(event.target.value)}
                      />
                    </label>

                    <div className={styles.buttonRow}>
                      <button className={styles.button} onClick={handleAssistant} disabled={assistantLoading || !assistantPrompt.trim()}>
                        {assistantLoading ? 'Thinking...' : 'Get AI Suggestions'}
                      </button>
                      <button className={styles.buttonGhost} onClick={useAssistantReplyInDraft} disabled={!assistantReply.trim()}>
                        Replace draft with reply
                      </button>
                    </div>

                    {assistantError ? <p className={styles.muted}>{assistantError}</p> : null}
                    {assistantReply ? <div className={styles.aiReply}>{assistantReply}</div> : null}
                  </div>
                ) : null}

                {activeRailTab === 'publish' ? (
                  <div className={styles.railPanel}>
                    <p className={styles.railTitle}>Publish checklist</p>
                    <div className={styles.checklist}>
                      <div className={styles.checkRow}>
                        <span className={articleTitle.trim() ? styles.checkDone : styles.checkOpen}>{articleTitle.trim() ? 'Ready' : 'Missing'}</span>
                        <span>Title is set</span>
                      </div>
                      <div className={styles.checkRow}>
                        <span className={metaDescription.trim().length >= 120 ? styles.checkDone : styles.checkOpen}>
                          {metaDescription.trim().length >= 120 ? 'Ready' : 'Missing'}
                        </span>
                        <span>Meta description is launch-safe</span>
                      </div>
                      <div className={styles.checkRow}>
                        <span className={seoMetrics.score >= 80 ? styles.checkDone : styles.checkOpen}>
                          {seoMetrics.score >= 80 ? 'Ready' : 'Needs work'}
                        </span>
                        <span>SEO score is 80+</span>
                      </div>
                    </div>

                    <div className={styles.buttonRow}>
                      <button className={styles.button} onClick={exportMarkdown} disabled={!hasDraft}>
                        Export Markdown
                      </button>
                      <button className={styles.buttonGhost} onClick={exportHtml} disabled={!hasDraft}>
                        Export HTML
                      </button>
                      <button className={styles.buttonGhost} onClick={exportBrief}>
                        Export Brief JSON
                      </button>
                    </div>

                    {publishMessage ? <p className={styles.muted}>{publishMessage}</p> : null}
                  </div>
                ) : null}
              </aside>
            </div>
          </section>
        </div>

        <div className={styles.rightCol}>
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Website Auditor</h2>
                <p className={styles.cardSubtitle}>Run one scan, then act on the top issues immediately.</p>
              </div>
              <span className={styles.costPill}>No AI credit</span>
            </div>

            <label className={styles.label}>
              URL
              <input
                className={styles.input}
                value={scanUrl}
                onChange={(event) => setScanUrl(event.target.value)}
                placeholder="https://example.com"
              />
            </label>

            <label className={styles.label} style={{ marginTop: '0.65rem' }}>
              Scan Type
              <select
                className={styles.select}
                value={scanMode}
                onChange={(event) => setScanMode(event.target.value as 'website_audit' | 'seo_checker' | 'ai_readiness')}
              >
                <option value="website_audit">Website Audit</option>
                <option value="seo_checker">SEO Checker</option>
                <option value="ai_readiness">AI Readiness Scan</option>
              </select>
            </label>

            <div className={styles.buttonRow}>
              <button className={styles.button} onClick={handleScan} disabled={scanLoading || !scanUrl.trim()}>
                {scanLoading ? 'Scanning...' : 'Run Scan'}
              </button>
            </div>

            {scanError ? <p className={styles.muted}>{scanError}</p> : null}

            {scanResult ? (
              <div className={styles.scanSummary}>
                <div className={styles.scanTopline}>
                  <strong>Score {scanResult.score}/100</strong>
                  <span>{scanResult.pagesScanned} pages scanned</span>
                </div>
                <p className={styles.historyMeta}>Mode: {formatScanMode(scanResult.mode)}</p>
                <p className={styles.historyMeta}>llms.txt detected: {scanResult.hasLlmsTxt ? 'yes' : 'no'}</p>
                <p className={styles.historyMeta}>
                  Repair queue: {openAuditIssues.length}/{scanResult.issues.length} open
                </p>
                <div className={styles.issueGrid}>
                  {scanResult.issues.length === 0 ? (
                    <article className={styles.issueCard}>
                      <p className={styles.issueTitle}>No major issues detected</p>
                      <p className={styles.issueDetail}>This is in a good place for launch QA.</p>
                    </article>
                  ) : (
                    scanResult.issues.slice(0, 4).map((issue) => (
                      <article key={issue} className={styles.issueCard}>
                        <p className={styles.issueTitle}>{issue}</p>
                        <p className={styles.issueDetail}>Convert this finding into a targeted AI rewrite or implementation note.</p>
                        <p className={styles.historyMeta}>Status: {resolvedAuditIssues[issue] ? 'resolved' : 'open'}</p>
                        <div className={styles.inlineActions}>
                          <button
                            className={styles.linkButton}
                            onClick={() =>
                              pushPromptToAssistant(
                                `Create an implementation-ready fix for this SEO audit issue: ${issue}\n\nCurrent draft:\n${content}`
                              )
                            }
                          >
                            Turn into AI task
                          </button>
                          <button className={styles.linkButton} onClick={() => markAuditIssueResolved(issue)} disabled={resolvedAuditIssues[issue]}>
                            Mark resolved
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>

                {scanResult.issues.length > 0 ? (
                  <div className={styles.repairQueue}>
                    <p className={styles.railTitle}>Repair Queue</p>
                    {openAuditIssues.length === 0 ? (
                      <p className={styles.muted}>All scanned issues are marked resolved. Run a fresh scan to verify impact.</p>
                    ) : (
                      <ul className={styles.blockerList}>
                        {openAuditIssues.slice(0, 6).map((issue) => (
                          <li key={issue}>{issue}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Scan History</h2>
                <p className={styles.cardSubtitle}>Keep recent reports visible without leaving the page.</p>
              </div>
            </div>

            <ul className={styles.listCompact}>
              {scanHistory.map((scan) => (
                <li key={scan.id} className={styles.historyItem}>
                  <p className={styles.historyHead}>
                    <span>{formatScanMode(scan.scan_type)}</span>
                    <span>{scan.score}/100</span>
                  </p>
                  <p className={styles.historyMeta}>{scan.target_url}</p>
                  <p className={styles.historyMeta}>
                    {scan.issues_count} issues • {new Date(scan.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
              {scanHistory.length === 0 ? <li className={styles.muted}>No scans logged yet.</li> : null}
            </ul>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Article Versions</h2>
                <p className={styles.cardSubtitle}>Save checkpoints before major AI edits so experiments feel safe.</p>
              </div>
            </div>

            <ul className={styles.listCompact}>
              {versions.map((version) => (
                <li key={version.id} className={styles.historyItem}>
                  <p className={styles.historyHead}>
                    <span>Score {version.score}</span>
                    <span>{new Date(version.savedAt).toLocaleTimeString()}</span>
                  </p>
                  <p className={styles.historyMeta}>{version.title || 'Untitled draft'}</p>
                  <div className={styles.inlineActions}>
                    <button className={styles.linkButton} onClick={() => restoreVersion(version)}>
                      Restore snapshot
                    </button>
                  </div>
                </li>
              ))}
              {versions.length === 0 ? <li className={styles.muted}>Save a snapshot to start version tracking.</li> : null}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
