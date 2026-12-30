import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useEffect, useMemo, useState } from "react";
import { getAuthUser } from "../../utils/auth";
import { salesTargetsApi } from "../../utils/apiClient";

type PeriodType = "weekly" | "monthly";

type TargetSummary = {
  periodType: PeriodType;
  periodStart: string;
  periodEnd: string;
  targetAmount: number;
  actualAmount: number;
  orderCount: number;
  achievementPercent: number;
  remainingAmount: number;
  isAchieved: boolean;
  lastUpdated?: string | null;
};

type SalesTargetSummaryResponse = {
  weekly: TargetSummary;
  monthly: TargetSummary;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

const formatPeriodLabel = (summary: TargetSummary) => {
  const start = new Date(summary.periodStart);
  const end = new Date(summary.periodEnd);

  return `${start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} - ${end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}`;
};

export default function MonthlyTarget() {
  const [activePeriod, setActivePeriod] = useState<PeriodType>("monthly");
  const [summary, setSummary] = useState<SalesTargetSummaryResponse | null>(
    null,
  );
  const [userRole, setUserRole] = useState("");
  const [draftTarget, setDraftTarget] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedSummary = summary?.[activePeriod] ?? null;
  const chartValue = Math.max(
    0,
    Math.min(selectedSummary?.achievementPercent || 0, 100),
  );

  const chartOptions: ApexOptions = useMemo(
    () => ({
      colors: [selectedSummary?.isAchieved ? "#12B76A" : "#465FFF"],
      chart: {
        fontFamily: "Outfit, sans-serif",
        type: "radialBar",
        height: 320,
        sparkline: {
          enabled: true,
        },
      },
      plotOptions: {
        radialBar: {
          startAngle: -85,
          endAngle: 85,
          hollow: {
            size: "80%",
          },
          track: {
            background: "#E4E7EC",
            strokeWidth: "100%",
            margin: 5,
          },
          dataLabels: {
            name: {
              show: false,
            },
            value: {
              fontSize: "36px",
              fontWeight: "600",
              offsetY: -35,
              color: "#1D2939",
              formatter: (val) => formatPercent(val),
            },
          },
        },
      },
      fill: {
        type: "solid",
      },
      stroke: {
        lineCap: "round",
      },
      labels: ["Progress"],
    }),
    [selectedSummary?.isAchieved],
  );

  const loadSummary = async () => {
    try {
      setIsLoading(true);
      setError("");

      const [authUser, result] = await Promise.all([
        getAuthUser(),
        salesTargetsApi.getSummary(),
      ]);

      setUserRole(authUser?.role || "");
      setSummary(result as SalesTargetSummaryResponse);
    } catch (loadError: any) {
      setError(loadError?.message || "Unable to load sales targets");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  useEffect(() => {
    if (!summary) {
      return;
    }

    setDraftTarget(String(summary[activePeriod]?.targetAmount || 0));
  }, [activePeriod, summary]);

  useEffect(() => {
    if (!message && !error) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setMessage("");
      setError("");
    }, 3500);

    return () => window.clearTimeout(timeoutId);
  }, [message, error]);

  const handleSaveTarget = async () => {
    const parsedTarget = Number(draftTarget);

    if (!Number.isFinite(parsedTarget) || parsedTarget < 0) {
      setError("Target amount must be a positive number or zero");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      const result = await salesTargetsApi.updateCurrent(
        activePeriod,
        parsedTarget,
      );
      setSummary((result as { summary: SalesTargetSummaryResponse }).summary);
      setMessage(
        `${activePeriod === "monthly" ? "Monthly" : "Weekly"} target saved successfully`,
      );
    } catch (saveError: any) {
      setError(saveError?.message || "Unable to save target");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="rounded-2xl px-5 pb-7 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
              Goals
            </p>
            <h3 className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
              Sales Targets
            </h3>
            <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
              Track weekly and monthly sales goals with live achievement
              progress.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-gray-950">
            {(["monthly", "weekly"] as PeriodType[]).map((periodType) => (
              <button
                key={periodType}
                type="button"
                onClick={() => setActivePeriod(periodType)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  activePeriod === periodType
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-gray-900"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                }`}
              >
                {periodType === "monthly" ? "Monthly" : "Weekly"}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50/70 to-cyan-50/60 p-4 dark:border-teal-500/20 dark:bg-white/[0.02]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gray-400">
                {activePeriod === "monthly" ? "Current Month" : "Current Week"}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                {selectedSummary
                  ? formatPeriodLabel(selectedSummary)
                  : "Loading period..."}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                selectedSummary?.isAchieved
                  ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                  : "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300"
              }`}
            >
              {selectedSummary?.isAchieved ? "Target achieved" : "In progress"}
            </span>
          </div>
        </div>

        <div className="relative mt-2">
          <div className="max-h-[330px]" id="chartDarkStyle">
            <Chart
              options={chartOptions}
              series={[chartValue]}
              type="radialBar"
              height={330}
            />
          </div>

          <span className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-[95%] rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
            {selectedSummary
              ? `${formatPercent(selectedSummary.achievementPercent)} of target`
              : "Loading..."}
          </span>
        </div>

        <p className="mx-auto mt-10 w-full max-w-[380px] text-center text-sm text-gray-500 sm:text-base">
          {isLoading
            ? "Loading current sales performance..."
            : selectedSummary && selectedSummary.targetAmount > 0
              ? selectedSummary.isAchieved
                ? `Great work. Sales are ${formatCurrency(selectedSummary.actualAmount - selectedSummary.targetAmount)} above the ${activePeriod} target.`
                : `${formatCurrency(selectedSummary.remainingAmount)} more in sales is needed to reach the ${activePeriod} target.`
              : `No ${activePeriod} target has been set yet. Add one to start tracking achievement percentage.`}
        </p>

        {userRole === "admin" && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-4 dark:border-gray-700 dark:bg-gray-950">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Set {activePeriod} sales target
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={draftTarget}
                  onChange={(event) => setDraftTarget(event.target.value)}
                  className="h-11 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                  placeholder={`Enter ${activePeriod} target amount`}
                />
              </div>
              <button
                type="button"
                onClick={handleSaveTarget}
                disabled={isSaving}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                {isSaving ? "Saving..." : "Save target"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-gray-100 px-5 py-5 sm:grid-cols-4 sm:gap-4 sm:px-6 dark:border-gray-800">
        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-white/[0.02]">
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Target
          </p>
          <p className="text-center text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {formatCurrency(selectedSummary?.targetAmount || 0)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-white/[0.02]">
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Sales
          </p>
          <p className="text-center text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {formatCurrency(selectedSummary?.actualAmount || 0)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-white/[0.02]">
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Achieved
          </p>
          <p className="text-center text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {formatPercent(selectedSummary?.achievementPercent || 0)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-white/[0.02]">
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Orders
          </p>
          <p className="text-center text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {selectedSummary?.orderCount || 0}
          </p>
        </div>
      </div>
    </div>
  );
}
