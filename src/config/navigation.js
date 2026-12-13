export const navItems = [
  ["dashboard", "D", "Dashboard"],
  ["dispatch", "+", "Dispatch"],
  ["tracking", "K", "Tracking"],
  ["driver", "M", "Driver App"],
  ["payroll", "$", "Payroll"],
  ["maintenance", "W", "Maintenance"],
  ["customers", "C", "Customers"],
  ["vendors", "V", "Vendors"],
  ["trucks", "T", "Trucks"],
  ["trailers", "R", "Trailers"],
  ["employees", "EM", "Employees"],
  ["employeeTypes", "ET", "Employee Types"],
  ["loadTypes", "LT", "Load Types"],
  ["unitTypes", "UT", "Unit Types"],
  ["serviceTypes", "ST", "Service Types"],
  ["more", "...", "More"],
  ["admin", "A", "Admin"]
];

export const moduleOptions = navItems.map(([id, icon, label]) => ({ id, icon, label }));

const BACKEND_TO_FRONTEND_MODULES = {
  expenses: "payroll",
  repairs: "maintenance",
  samsara: "tracking"
};

const fallbackById = new Map(navItems.map(([id, icon, label], index) => [id, { id, icon, label, sortOrder: index * 10 }]));

export function moduleCatalogToNavItems(modules = []) {
  const seen = new Set();
  return normalizeModuleCatalog(modules).reduce((items, module) => {
    if (seen.has(module.id)) return items;
    seen.add(module.id);
    items.push([module.id, module.icon, module.label, module.backendId]);
    return items;
  }, []);
}

export function moduleCatalogToOptions(modules = []) {
  const normalized = normalizeModuleCatalog(modules);
  if (!normalized.length) return moduleOptions;
  const seen = new Set();
  return normalized.reduce((options, { id, icon, label, backendId }) => {
    if (seen.has(id)) return options;
    seen.add(id);
    options.push({ id, icon, label, backendId });
    return options;
  }, []);
}

export function normalizeModuleCatalog(modules = []) {
  const source = modules.length ? modules : navItems.map(([id, icon, label], index) => ({ id, icon, label, sortOrder: index * 10 }));
  return source
    .map((module, index) => {
      const backendId = String(module.id || "").trim();
      const id = toFrontendModuleId(backendId);
      const fallback = fallbackById.get(id) || {};
      return {
        id,
        backendId,
        icon: module.icon || fallback.icon || labelIcon(module.label || fallback.label || id),
        label: module.label || fallback.label || id,
        sortOrder: Number.isFinite(Number(module.sortOrder)) ? Number(module.sortOrder) : index * 10
      };
    })
    .filter((module) => module.id)
    .sort((left, right) => left.sortOrder - right.sortOrder || left.label.localeCompare(right.label));
}

export function toFrontendModuleId(moduleId) {
  return BACKEND_TO_FRONTEND_MODULES[moduleId] || moduleId;
}

function labelIcon(label) {
  const words = String(label || "").trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.map((word) => word[0]).join("") : words[0]?.slice(0, 2) || "?").toUpperCase();
}
