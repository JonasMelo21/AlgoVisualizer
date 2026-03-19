import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Users,
  GitCommit,
  TrendingUp,
  TrendingDown,
  Trophy,
  Star,
  GitPullRequest,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  BarChart3,
  Plus,
  Minus,
} from "lucide-react";

const REPO_OWNER = "JonasMelo21";
const REPO_NAME = "AlgoVisualizer";
const GITHUB_API = "https://api.github.com";

const RANK_COLORS = [
  { bg: "from-yellow-500/20 to-amber-500/20", border: "border-yellow-500/40", text: "text-yellow-400", badge: "bg-yellow-500" },
  { bg: "from-gray-400/20 to-slate-400/20", border: "border-gray-400/40", text: "text-gray-300", badge: "bg-gray-400" },
  { bg: "from-amber-700/20 to-orange-700/20", border: "border-amber-700/40", text: "text-amber-600", badge: "bg-amber-700" },
];

const DEFAULT_RANK = { bg: "from-blue-500/10 to-indigo-500/10", border: "border-blue-500/20", text: "text-blue-400", badge: "bg-blue-600" };

function getRankStyle(index) {
  return RANK_COLORS[index] ?? DEFAULT_RANK;
}

function StatCard({ icon, label, value, color = "text-blue-400", loading }) {
  const Icon = icon;
  return (
    <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl bg-gray-800/60`}>
        <Icon className={`h-6 w-6 ${color}`} />
      </div>
      <div>
        <p className="text-gray-400 text-sm">{label}</p>
        {loading ? (
          <div className="h-6 w-16 bg-gray-700 rounded animate-pulse mt-1" />
        ) : (
          <p className="text-white text-xl font-bold">{value ?? "—"}</p>
        )}
      </div>
    </div>
  );
}

function ContributorRow({ contributor, rank }) {
  const style = getRankStyle(rank);
  const addDel = contributor.weeks
    ? contributor.weeks.reduce(
        (acc, w) => ({ a: acc.a + w.a, d: acc.d + w.d }),
        { a: 0, d: 0 }
      )
    : null;

  return (
    <div
      className={`relative bg-gradient-to-r ${style.bg} border ${style.border} rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg`}
    >
      {/* Rank badge */}
      <div className={`absolute -top-2 -left-2 w-7 h-7 ${style.badge} rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md`}>
        {rank + 1}
      </div>

      {/* Avatar */}
      <a
        href={contributor.html_url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-shrink-0 flex items-center gap-3 group"
        aria-label={`View ${contributor.login}'s GitHub profile`}
      >
        <img
          src={contributor.avatar_url}
          alt={contributor.login}
          className="w-12 h-12 rounded-full border-2 border-gray-700 group-hover:border-blue-400 transition-colors duration-200"
        />
        <div>
          <p className="font-semibold text-gray-100 group-hover:text-blue-400 transition-colors duration-200 flex items-center gap-1">
            {contributor.login}
            <ExternalLink className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
          {rank < 3 && (
            <p className={`text-xs font-medium ${style.text}`}>
              {rank === 0 ? "🥇 Top Contributor" : rank === 1 ? "🥈 2nd Place" : "🥉 3rd Place"}
            </p>
          )}
        </div>
      </a>

      {/* Metrics */}
      <div className="flex flex-wrap gap-4 sm:ml-auto">
        <div className="flex items-center gap-1.5 text-sm">
          <GitCommit className="h-4 w-4 text-purple-400" />
          <span className="text-gray-300 font-medium">{contributor.total ?? contributor.contributions}</span>
          <span className="text-gray-500">commits</span>
        </div>
        {addDel && (
          <>
            <div className="flex items-center gap-1.5 text-sm">
              <Plus className="h-4 w-4 text-green-400" />
              <span className="text-green-400 font-medium">{addDel.a.toLocaleString()}</span>
              <span className="text-gray-500">added</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Minus className="h-4 w-4 text-red-400" />
              <span className="text-red-400 font-medium">{addDel.d.toLocaleString()}</span>
              <span className="text-gray-500">deleted</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function WeeklyChart({ weeks }) {
  if (!weeks || weeks.length === 0) return null;

  // Show only the last 26 weeks (6 months)
  const recent = weeks.slice(-26);
  const maxCommits = Math.max(...recent.map((w) => w.c), 1);

  return (
    <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-5 w-5 text-blue-400" />
        <h3 className="text-gray-200 font-semibold">Commit Activity (last 26 weeks)</h3>
      </div>
      <div className="flex items-end gap-0.5 h-24">
        {recent.map((week, i) => {
          const height = maxCommits > 0 ? (week.c / maxCommits) * 100 : 0;
          return (
            <div
              key={week.w ?? i}
              className="flex-1 group relative"
              title={`${new Date(week.w * 1000).toLocaleDateString()} — ${week.c} commit${week.c !== 1 ? "s" : ""}`}
            >
              <div
                className="w-full rounded-t bg-blue-500/60 group-hover:bg-blue-400 transition-colors duration-150"
                style={{ height: `${Math.max(height, week.c > 0 ? 4 : 1)}%` }}
              />
            </div>
          );
        })}
      </div>
      <p className="text-gray-500 text-xs mt-2 text-right">Hover over a bar for details</p>
    </div>
  );
}

export default function ContributorsPage({ navigate }) {
  const [contributors, setContributors] = useState([]);
  const [repoStats, setRepoStats] = useState(null);
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, repoRes, activityRes] = await Promise.all([
        fetch(`${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}/stats/contributors`),
        fetch(`${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}`),
        fetch(`${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}/stats/commit_activity`),
      ]);

      // GitHub returns 202 while computing stats — retry after a delay
      if (statsRes.status === 202) {
        setRetrying(true);
        setTimeout(fetchData, 3000);
        return;
      }

      setRetrying(false);

      if (!statsRes.ok) throw new Error(`GitHub API error: ${statsRes.status}`);

      const statsData = await statsRes.json();
      const repoData = repoRes.ok ? await repoRes.json() : null;
      const activityData = activityRes.ok ? await activityRes.json() : [];

      // Sort contributors by total commits descending
      const sorted = Array.isArray(statsData)
        ? [...statsData].sort((a, b) => b.total - a.total)
        : [];

      setContributors(sorted);
      setRepoStats(repoData);
      setWeeklyActivity(
        Array.isArray(activityData)
          ? activityData.map((w) => ({ w: w.week, c: w.total }))
          : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  // fetchData is intentionally omitted from deps to avoid infinite retry loop on 202
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalCommits = contributors.reduce((sum, c) => sum + c.total, 0);
  const totalAdditions = contributors.reduce(
    (sum, c) => sum + (c.weeks?.reduce((s, w) => s + w.a, 0) ?? 0),
    0
  );
  const totalDeletions = contributors.reduce(
    (sum, c) => sum + (c.weeks?.reduce((s, w) => s + w.d, 0) ?? 0),
    0
  );

  return (
    <div className="px-4 sm:px-6 py-6 sm:py-10 max-w-5xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate("home")}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors duration-200 group"
        aria-label="Back to home"
      >
        <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform duration-200" />
        <span className="text-sm font-medium">Back to Home</span>
      </button>

      {/* Header */}
      <div className="mb-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-2xl mb-4">
          <Users className="h-9 w-9 text-blue-400" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">Contributors</h1>
        <p className="text-gray-400 text-sm sm:text-base max-w-xl mx-auto">
          Real-time contribution metrics for{" "}
          <a
            href={`https://github.com/${REPO_OWNER}/${REPO_NAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            {REPO_OWNER}/{REPO_NAME}
          </a>{" "}
          fetched directly from the GitHub API.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 mb-8 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-red-300 font-medium">Failed to load data</p>
            <p className="text-red-400/70 text-sm mt-1">{error}</p>
            <button
              onClick={fetchData}
              className="mt-3 flex items-center gap-2 text-sm text-red-300 hover:text-red-200 transition-colors"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        </div>
      )}

      {/* Retrying notice */}
      {retrying && !error && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 mb-8 flex items-center gap-3">
          <RefreshCw className="h-5 w-5 text-blue-400 animate-spin" />
          <p className="text-blue-300 text-sm">
            GitHub is computing stats for the first time — retrying in a few seconds…
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={Users}
          label="Contributors"
          value={contributors.length || repoStats?.network_count}
          color="text-blue-400"
          loading={loading}
        />
        <StatCard
          icon={GitCommit}
          label="Total Commits"
          value={totalCommits > 0 ? totalCommits.toLocaleString() : undefined}
          color="text-purple-400"
          loading={loading}
        />
        <StatCard
          icon={TrendingUp}
          label="Lines Added"
          value={totalAdditions > 0 ? `+${totalAdditions.toLocaleString()}` : undefined}
          color="text-green-400"
          loading={loading}
        />
        <StatCard
          icon={TrendingDown}
          label="Lines Deleted"
          value={totalDeletions > 0 ? `-${totalDeletions.toLocaleString()}` : undefined}
          color="text-red-400"
          loading={loading}
        />
      </div>

      {/* Repo quick info */}
      {repoStats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <StatCard icon={Star} label="Stars" value={repoStats.stargazers_count?.toLocaleString()} color="text-yellow-400" loading={false} />
          <StatCard icon={GitPullRequest} label="Forks" value={repoStats.forks_count?.toLocaleString()} color="text-pink-400" loading={false} />
          <StatCard icon={Trophy} label="Watchers" value={repoStats.watchers_count?.toLocaleString()} color="text-amber-400" loading={false} />
        </div>
      )}

      {/* Weekly commit activity chart */}
      {weeklyActivity.length > 0 && !loading && (
        <div className="mb-8">
          <WeeklyChart weeks={weeklyActivity} />
        </div>
      )}

      {/* Leaderboard */}
      <div>
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="h-5 w-5 text-yellow-400" />
          <h2 className="text-xl font-bold text-white">Leaderboard</h2>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 animate-pulse h-20" />
            ))}
          </div>
        ) : contributors.length === 0 && !error ? (
          <div className="text-center py-12 text-gray-500">No contributor data available.</div>
        ) : (
          <div className="space-y-4">
            {contributors.map((c, i) => (
              <ContributorRow key={c.author?.login ?? i} contributor={{ ...c.author, total: c.total, weeks: c.weeks }} rank={i} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 text-center text-gray-600 text-xs">
        Data sourced from the{" "}
        <a
          href="https://docs.github.com/en/rest"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-gray-400 underline"
        >
          GitHub REST API
        </a>
        . Stats may be cached by GitHub for up to 24 hours.
      </div>
    </div>
  );
}
