export function collectClipboardFiles(data: DataTransfer | null): File[] {
  if (!data) {
    return [];
  }
  const files: File[] = [];
  const seen = new Set<string>();

  const add = (file: File | null) => {
    if (!file) {
      return;
    }
    const key = `${file.name}:${file.size}:${file.type}:${file.lastModified}`;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    files.push(file);
  };

  for (const file of Array.from(data.files)) {
    add(file);
  }
  for (const item of Array.from(data.items)) {
    if (item.kind === "file") {
      add(item.getAsFile());
    }
  }
  return files;
}
