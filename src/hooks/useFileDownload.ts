import { useRef, useState } from 'react';

import { toast } from '@/components/ui/toast';
import { downloadFile } from '@/lib/downloadFile';

export function useFileDownload() {
  const inProgress = useRef(false);
  const [isDownloading, setIsDownloading] = useState(false);

  async function startDownload(url: string, filename: string) {
    if (inProgress.current) return;

    inProgress.current = true;
    setIsDownloading(true);

    try {
      await downloadFile(url, filename);
    } catch {
      toast.add({
        title: 'Download failed',
        description: 'We could not download the file. Please try again.',
        type: 'error',
      });
    } finally {
      inProgress.current = false;
      setIsDownloading(false);
    }
  }

  return { isDownloading, startDownload };
}
