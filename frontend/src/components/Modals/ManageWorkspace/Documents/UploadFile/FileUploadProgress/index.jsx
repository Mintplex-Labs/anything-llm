import React, { useState, useEffect, useRef, memo } from "react";
import truncate from "truncate";
import { useTranslation } from "react-i18next";
import { CheckCircle, Clock, XCircle } from "@phosphor-icons/react";
import { humanFileSize, milliToHms } from "../../../../../../utils/numbers";
import PreLoader from "../../../../../Preloader";
import { UPLOAD_STATUS } from "../../hooks/useUploadQueue";

/**
 * One row of the upload list. The upload itself is run by `useUploadQueue`;
 * the row only shows its state and removes itself a while after it settles.
 */
function FileUploadProgressComponent({
  uuid,
  file,
  setFiles,
  status = UPLOAD_STATUS.queued,
  error = "",
  startedAt = null,
  rejected = false,
  reason = null,
  relativePath = null,
  onSettled,
}) {
  const { t } = useTranslation();
  const [timerMs, setTimerMs] = useState(10);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Every timer this row starts, so nothing fires after unmount.
  const timers = useRef([]);
  const track = (id) => (timers.current.push(id), id);
  useEffect(() => () => timers.current.forEach((id) => clearTimeout(id)), []);

  useEffect(() => {
    if (status !== UPLOAD_STATUS.uploading || !startedAt) return;
    const timer = setInterval(() => setTimerMs(Date.now() - startedAt), 100);
    return () => clearInterval(timer);
  }, [status, startedAt]);

  useEffect(() => {
    if (
      rejected ||
      status === UPLOAD_STATUS.queued ||
      status === UPLOAD_STATUS.uploading
    )
      return;

    onSettled?.();

    // Let the result sit for a beat, fade it, then drop it from the queue.
    track(
      setTimeout(() => {
        setIsFadingOut(true);
        track(
          setTimeout(
            () => setFiles((prev) => prev.filter((i) => i.uid !== uuid)),
            300
          )
        );
      }, 5000)
    );
  }, [status]);

  const name = truncate(relativePath || file.name, 30);

  if (rejected || status === UPLOAD_STATUS.failed) {
    return (
      <div
        className={`${
          isFadingOut ? "file-upload-fadeout" : "file-upload"
        } h-14 px-2 py-2 flex items-center gap-x-4 rounded-lg bg-error/40 light:bg-error/30 light:border-solid light:border-error/40 border border-transparent`}
      >
        <div className="w-6 h-6 flex-shrink-0">
          <XCircle
            color="var(--theme-bg-primary)"
            className="w-6 h-6 stroke-white bg-error rounded-full p-1 w-full h-full"
          />
        </div>
        <div className="flex flex-col">
          <p className="text-white light:text-red-600 text-xs font-semibold">
            {name}
          </p>
          <p className="text-red-100 light:text-red-600 text-xs font-medium">
            {rejected ? reason || "this file failed to upload" : error}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${
        isFadingOut ? "file-upload-fadeout" : "file-upload"
      } h-14 px-2 py-2 flex items-center gap-x-4 rounded-lg bg-zinc-800 light:border-solid light:border-theme-modal-border light:bg-theme-bg-sidebar border border-white/20 shadow-md`}
    >
      <div className="w-6 h-6 flex-shrink-0">
        <StatusIcon status={status} />
      </div>
      <div className="flex flex-col">
        <p className="text-white light:text-theme-text-primary text-xs font-medium">
          {name}
        </p>
        <p className="text-white/80 light:text-theme-text-secondary text-xs font-medium">
          {humanFileSize(file.size)} | {statusText(status, timerMs, t)}
        </p>
      </div>
    </div>
  );
}

function statusText(status, timerMs, t) {
  switch (status) {
    case UPLOAD_STATUS.queued:
      return t("connectors.upload.queued");
    default:
      return milliToHms(timerMs);
  }
}

function StatusIcon({ status }) {
  switch (status) {
    case UPLOAD_STATUS.complete:
      return (
        <CheckCircle
          color="var(--theme-bg-primary)"
          className="w-6 h-6 stroke-white bg-green-500 rounded-full p-1 w-full h-full"
        />
      );
    case UPLOAD_STATUS.queued:
      return (
        <Clock className="w-6 h-6 text-white/60 light:text-theme-text-secondary" />
      );
    default:
      return (
        <div className="flex items-center justify-center">
          <PreLoader size="6" />
        </div>
      );
  }
}

export default memo(FileUploadProgressComponent);
