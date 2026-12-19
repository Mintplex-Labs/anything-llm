import { useCallback, useEffect, useRef, useState } from "react";
import { v4 } from "uuid";
import System from "@/models/system";
import Workspace from "@/models/workspace";
import { groupDroppedFiles, groupFilesIntoFolder } from "@/utils/folderUpload";

/**
 * How many files are sent to the server at once. Dropping a folder can queue
 * hundreds of files; sending them all at once floods the document processor
 * (and over HTTP/2 the browser no longer caps requests per host for us).
 */
export const MAX_CONCURRENT_UPLOADS = 3;

/**
 * Upload states a row can be in.
 * - queued: waiting for a free upload slot
 * - uploading: being sent to the server
 * - complete / failed: the server answered
 */
export const UPLOAD_STATUS = {
  queued: "queued",
  uploading: "uploading",
  complete: "complete",
  failed: "failed",
};

const PENDING = [UPLOAD_STATUS.queued, UPLOAD_STATUS.uploading];

/**
 * Pending upload count per mounted queue, so the modal can warn before closing.
 * Module-level because the close handler (X button and Escape) lives in
 * useManageWorkspaceModal, which sits above the modal and outside this tree.
 */
const pendingByQueue = new Map();

/**
 * Whether any upload queue still has files waiting or being sent.
 * @returns {boolean}
 */
export function hasPendingUploads() {
  for (const count of pendingByQueue.values()) if (count > 0) return true;
  return false;
}

/**
 * Build the multipart body for one queued file.
 * folderName/metadata MUST be appended before the file part - multer only
 * populates request.body with text fields it saw before the file, so
 * reordering these silently breaks folder uploads server-side.
 */
function uploadFormData({ file, folderName, relativePath }) {
  const formData = new FormData();
  if (!!folderName && !!relativePath) {
    formData.append("folderName", folderName);
    formData.append(
      "metadata",
      JSON.stringify({ title: relativePath, docSource: relativePath })
    );
    // Flatten the relative path into the upload name so files from
    // different subfolders that share a basename cannot clobber each
    // other in the document processor's hotdir mid-upload.
    formData.append("file", file, relativePath.replace(/\//g, "_"));
  } else {
    formData.append("file", file, file.name);
  }
  return formData;
}

/**
 * The queue of uploads, shared by every drop target in the picker.
 *
 * There are two ways to start an upload and they must feed the same queue and
 * the same progress list: the dropzone under the picker, where the drop's own
 * folder structure decides the destination, and an individual folder row,
 * where the user has named the destination by dropping onto it.
 *
 * At most MAX_CONCURRENT_UPLOADS files are sent at a time; the rest wait.
 * Everything still waiting or being sent is stopped when the queue unmounts.
 *
 * @param {string} slug the workspace the files are uploaded to
 */
export default function useUploadQueue(slug) {
  /** Whether the document processor is up; nothing can be uploaded if not. */
  const [ready, setReady] = useState(false);
  const [files, setFiles] = useState([]);

  const slugRef = useRef(slug);
  slugRef.current = slug;
  const waiting = useRef([]);
  const running = useRef(0);
  const controllers = useRef(new Map());
  const unmounted = useRef(false);
  const queueId = useRef(v4());

  useEffect(() => {
    let cancelled = false;
    System.checkDocumentProcessorOnline().then((online) => {
      if (!cancelled) setReady(online);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateFile = useCallback((uid, changes) => {
    setFiles((prev) =>
      prev.map((file) => (file.uid === uid ? { ...file, ...changes } : file))
    );
  }, []);

  const upload = useCallback(
    async (item) => {
      const controller = new AbortController();
      controllers.current.set(item.uid, controller);
      updateFile(item.uid, {
        status: UPLOAD_STATUS.uploading,
        startedAt: Date.now(),
      });

      let result;
      try {
        const { response, data } = await Workspace.uploadFile(
          slugRef.current,
          uploadFormData(item),
          controller.signal
        );
        result = response.ok
          ? { status: UPLOAD_STATUS.complete }
          : { status: UPLOAD_STATUS.failed, error: data?.error };
      } catch (error) {
        result = { status: UPLOAD_STATUS.failed, error: error.message };
      } finally {
        controllers.current.delete(item.uid);
      }

      if (unmounted.current) return;
      updateFile(item.uid, result);
    },
    [updateFile]
  );

  /** Start waiting files until every upload slot is in use. */
  const pump = useCallback(() => {
    while (
      !unmounted.current &&
      running.current < MAX_CONCURRENT_UPLOADS &&
      waiting.current.length > 0
    ) {
      const item = waiting.current.shift();
      running.current += 1;
      upload(item).finally(() => {
        running.current -= 1;
        pump();
      });
    }
  }, [upload]);

  /**
   * Add files to the list. Rejected files are shown but never sent.
   * @param {object[]} items
   */
  const enqueue = useCallback(
    (items) => {
      const uploads = items.filter((item) => !item.rejected);
      setFiles((prev) => [
        ...prev.filter((file) => !file.rejected),
        ...items.map((item) =>
          item.rejected ? item : { ...item, status: UPLOAD_STATUS.queued }
        ),
      ]);
      waiting.current.push(...uploads);
      pump();
    },
    [pump]
  );

  // Closing the modal must not leave uploads running with nothing to show them.
  useEffect(() => {
    unmounted.current = false;
    const id = queueId.current;
    return () => {
      unmounted.current = true;
      waiting.current = [];
      controllers.current.forEach((controller) => controller.abort());
      pendingByQueue.delete(id);
    };
  }, []);

  const pending = files.filter((file) => PENDING.includes(file.status)).length;

  // Let the modal ask before closing throws away uploads still pending.
  useEffect(() => {
    pendingByQueue.set(queueId.current, pending);
  }, [pending]);

  /**
   * Queue a drop on the main dropzone. Loose files land in custom-documents;
   * a dropped folder becomes a folder of the same name.
   * @param {File[]} accepted
   * @param {Array<{file: File, errors: Array<{code: string}>}>} rejections
   */
  const enqueueDrop = useCallback(
    (accepted = [], rejections = []) => {
      const grouped = groupDroppedFiles(accepted);
      enqueue([
        ...grouped.looseFiles.map((file) => ({ uid: v4(), file })),
        ...grouped.folders.flatMap(({ folderName, files: folderFiles }) =>
          folderFiles.map(({ file, relativePath }) => ({
            uid: v4(),
            file,
            folderName,
            relativePath,
          }))
        ),
        ...rejections.map((rejection) => ({
          uid: v4(),
          file: rejection.file,
          rejected: true,
          reason: rejection.errors[0].code,
        })),
      ]);
    },
    [enqueue]
  );

  /**
   * Queue a drop that was aimed at a specific folder row.
   * @param {File[]} accepted
   * @param {string} folderName
   * @returns {{queued: number, skipped: number}}
   */
  const enqueueIntoFolder = useCallback(
    (accepted = [], folderName) => {
      const { files: targeted, skipped } = groupFilesIntoFolder(
        accepted,
        folderName
      );
      if (targeted.length > 0)
        enqueue(
          targeted.map(({ file, relativePath }) => ({
            uid: v4(),
            file,
            folderName,
            relativePath,
          }))
        );
      return { queued: targeted.length, skipped };
    },
    [enqueue]
  );

  return {
    ready,
    files,
    setFiles,
    pending,
    enqueueDrop,
    enqueueIntoFolder,
  };
}
