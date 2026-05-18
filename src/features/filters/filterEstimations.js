export const emptyFilters = {
  search: "",
  status: "all",
  department: "all",
  saleId: "all",
  marginRange: "all",
  minValue: "",
  maxValue: "",
};

export function filterEstimations(estimations, filters) {
  return estimations.filter((estimation) => {
    const search = filters.search.trim().toLowerCase();
    if (search) {
      const haystack = `${estimation.estNo} ${estimation.customer} ${estimation.project} ${estimation.saleName} ${estimation.secondary ?? ""}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    if (filters.status !== "all" && estimation.status !== filters.status) return false;
    if (filters.department !== "all" && estimation.department !== filters.department) return false;
    if (filters.saleId !== "all" && estimation.saleId !== filters.saleId) return false;
    if (filters.minValue && estimation.projectValue < Number(filters.minValue)) return false;
    if (filters.maxValue && estimation.projectValue > Number(filters.maxValue)) return false;
    if (filters.marginRange === "high" && estimation.margin < 20) return false;
    if (filters.marginRange === "mid" && (estimation.margin < 10 || estimation.margin >= 20)) return false;
    if (filters.marginRange === "low" && estimation.margin >= 10) return false;

    return true;
  });
}
