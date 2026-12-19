export function currentMonthValue(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

export function formatMonthLabel(value: string): string {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) return value;
  return new Date(year, month - 1, 1).toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export function recentMonthOptions(count = 12): string[] {
  const options: string[] = [];
  const cursor = new Date();
  cursor.setDate(1);

  for (let index = 0; index < count; index += 1) {
    const month = String(cursor.getMonth() + 1).padStart(2, "0");
    options.push(`${cursor.getFullYear()}-${month}`);
    cursor.setMonth(cursor.getMonth() - 1);
  }

  return options;
}
