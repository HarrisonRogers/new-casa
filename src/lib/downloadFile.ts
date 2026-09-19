export async function downloadFile(url: string, filename: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Download failed (${response.status})`);
  }

  // Remote URLs can ignore the download attribute. A local blob URL can be saved.
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.hidden = true;

  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    // Give the browser time to start consuming the blob before releasing it.
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  }
}
