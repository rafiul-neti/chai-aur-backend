export function getPageLimitSkip(page: string, limit: string) {
  const pageNum = page ? Number(page) : 1;
  const limitNum = limit ? Number(limit) : 10;
  const skip = (pageNum - 1) * limitNum;

  return { pageNum, limitNum, skip };
}
