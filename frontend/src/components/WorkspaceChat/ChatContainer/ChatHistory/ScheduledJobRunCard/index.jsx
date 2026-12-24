import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Play, ArrowRight } from "@phosphor-icons/react";
import paths from "@/utils/paths";
import StatusBadge from "@/pages/GeneralSettings/ScheduledJobs/components/StatusBadge";

/**
 * Card for a run started by the run-scheduled-job tool. The status is the one
 * the run had when the tool answered.
 * @param {{content: {jobId: number|string, runId: number|string, jobName?: string, status?: string}}} props
 */
export default function ScheduledJobRunCard({ props }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { jobId, runId, jobName, status } = props.content || {};
  const hasRun = !!jobId && !!runId;

  const goToRun = () => {
    if (!hasRun) return;
    navigate(paths.settings.scheduledJobRunDetail(jobId, runId));
  };

  return (
    <div className="flex justify-center w-full my-2">
      <div className="w-full max-w-[750px] mr-4">
        <button
          type="button"
          onClick={goToRun}
          disabled={!hasRun}
          className="border-none w-full flex items-center justify-between bg-zinc-800 light:bg-slate-100 rounded-xl px-2 py-1 hover:bg-zinc-700 light:hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex items-center gap-x-3 min-w-0">
            <div className="bg-sky-100 text-sky-700 rounded-lg flex items-center justify-center flex-shrink-0 h-[48px] w-[48px]">
              <Play size={24} weight="bold" />
            </div>
            <div className="flex flex-col min-w-0 text-left">
              <p className="text-white light:text-slate-900 text-sm font-medium truncate leading-snug">
                {jobName || t("scheduledJobs.runCard.title")}
              </p>
              <p className="text-zinc-400 light:text-slate-500 text-xs leading-snug truncate">
                {t("scheduledJobs.runCard.title")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-x-3 flex-shrink-0 ml-4">
            <StatusBadge status={status} />
            <div className="flex items-center gap-x-2 px-4 py-2 rounded-lg border border-zinc-600 light:border-theme-sidebar-border text-white light:text-theme-text-primary text-sm font-medium">
              <span>{t("scheduledJobs.runCard.viewRun")}</span>
              <ArrowRight size={16} weight="bold" />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
