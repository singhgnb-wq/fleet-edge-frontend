import React, { useEffect, useMemo, useState } from "react";
import { LoadingIndicator } from "../../LoadingIndicator.jsx";
import { moduleOptions as defaultModuleOptions } from "../../../config/navigation.js";
import {
  API_BASE_URL,
  SUPER_USER_ROLE,
  approveCompanyUser,
  assignUserRole,
  createRole,
  deactivateIntegrationConfig,
  disableCompanyUser,
  getCompanyUsers,
  getIntegrationSnapshot,
  getRoles,
  saveIntegrationConfig,
  updateIntegrationConfig,
  updateRoleModules
} from "../../../services/authService.js";

const adminTabs = [
  ["users", "Users"],
  ["roleMapping", "Role Mapping"],
  ["roles", "Roles"],
  ["integrations", "Integrations"]
];

export function AdminAccessView({ app, setApp, authSession, onSessionUpdated, moduleOptions = defaultModuleOptions }) {
  const [activeTab, setActiveTab] = useState("users");
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleModules, setNewRoleModules] = useState(["dashboard"]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [integrationModalOpen, setIntegrationModalOpen] = useState(false);
  const [integrationProviders, setIntegrationProviders] = useState([]);
  const [integrationConfigs, setIntegrationConfigs] = useState([]);
  const [integrationAuthType, setIntegrationAuthType] = useState("api_key");
  const [integrationWebhookStatus, setIntegrationWebhookStatus] = useState("inactive");
  const [editingIntegration, setEditingIntegration] = useState(null);
  const isSuperUser = authSession?.user?.role === SUPER_USER_ROLE;
  const selectedRole = useMemo(
    () => roles.find((role) => role.id === selectedRoleId) || roles[0],
    [roles, selectedRoleId]
  );

  useEffect(() => {
    refreshAccessData();
  }, []);

  async function refreshAccessData() {
    setLoading(true);
    try {
      const [nextRoles, nextUsers, integrations] = await Promise.all([
        getRoles().catch(() => []),
        getCompanyUsers().catch(() => []),
        getIntegrationSnapshot().catch((error) => {
          setStatus(error.message || "Integration provider list could not be loaded.");
          return { integrationProviders: app.integrationProviders || [], integrationConfigs: app.integrationConfigs || [] };
        })
      ]);
      setRoles(nextRoles);
      setUsers(nextUsers);
      setIntegrationProviders((integrations.integrationProviders || []).length ? integrations.integrationProviders : (app.integrationProviders || []));
      setIntegrationConfigs(integrations.integrationConfigs || []);
      setSelectedRoleId((current) => nextRoles.some((role) => role.id === current) ? current : nextRoles[0]?.id || "");
    } finally {
      setLoading(false);
    }
  }

  function toggleNewRoleModule(moduleId) {
    setNewRoleModules((current) => current.includes(moduleId)
      ? current.filter((item) => item !== moduleId)
      : [...current, moduleId]);
  }

  async function handleCreateRole(event) {
    event.preventDefault();
    setStatus("");
    const roleName = newRoleName;
    const modules = newRoleModules;
    setConfirmation({
      title: "Create Role",
      message: `Create role "${roleName}" with ${modules.length} module assignment${modules.length === 1 ? "" : "s"}?`,
      confirmLabel: "Create Role",
      onConfirm: async () => {
        const createdRole = await createRole({ name: roleName, modules });
        setNewRoleName("");
        setNewRoleModules(["dashboard"]);
        setRoleModalOpen(false);
        await refreshAccessData();
        setSelectedRoleId(createdRole.id);
        setStatus("Role created.");
      }
    });
  }

  function handleRoleModuleChange(role, moduleId) {
    const moduleLabel = moduleOptions.find((module) => module.id === moduleId)?.label || moduleId;
    const assigning = !role.modules.includes(moduleId);
    setStatus("");
    setConfirmation({
      title: "Confirm Module Access",
      message: `${assigning ? "Grant" : "Remove"} ${moduleLabel} access ${assigning ? "to" : "from"} ${role.name}?`,
      confirmLabel: assigning ? "Grant Access" : "Remove Access",
      onConfirm: async () => {
        const modules = assigning
          ? [...role.modules, moduleId]
          : role.modules.filter((item) => item !== moduleId);
        const savedRole = await updateRoleModules(role.id, modules);
        await refreshAccessData();
        if ((authSession.user.roles || [authSession.user.role]).includes(savedRole.name)) {
          onSessionUpdated({ ...authSession, user: { ...authSession.user, modules: savedRole.modules } });
        }
        setStatus(`${savedRole.name} module access updated.`);
      }
    });
  }

  async function handleAssignRole(userId, roleName) {
    const user = users.find((item) => item.id === userId);
    if (user?.role === roleName) return;
    const roleIsPrivileged = roleName === "Admin" || roleName === SUPER_USER_ROLE;
    setStatus("");
    setConfirmation({
      title: roleIsPrivileged ? "Confirm Admin Access" : "Confirm Role Assignment",
      message: `Assign ${user?.name || "this user"} to ${roleName}?`,
      confirmLabel: roleIsPrivileged ? "Grant Admin Access" : "Assign Role",
      onConfirm: async () => {
        const savedUser = await assignUserRole(userId, roleName);
        await refreshAccessData();
        if (savedUser.id === authSession.user.id) {
          const savedRole = roles.find((role) => role.name === savedUser.role);
          onSessionUpdated({ ...authSession, user: { ...authSession.user, role: savedUser.role, modules: savedRole?.modules || authSession.user.modules } });
        }
        setStatus(`${savedUser.name} is now ${savedUser.role}.`);
      }
    });
  }

  function handleUserStatus(user, action) {
    const approving = action === "approve";
    setStatus("");
    setConfirmation({
      title: approving ? "Approve User" : "Disable User",
      message: `${approving ? "Approve" : "Disable"} ${user.name}?`,
      confirmLabel: approving ? "Approve" : "Disable",
      onConfirm: async () => {
        const savedUser = approving
          ? await approveCompanyUser(user.id)
          : await disableCompanyUser(user.id);
        await refreshAccessData();
        setStatus(`${savedUser.name} is ${savedUser.status}.`);
      }
    });
  }

  async function handleIntegrationSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const providerId = editingIntegration?.providerId || form.get("providerId");
    const config = {
      providerId,
      displayName: form.get("displayName"),
      baseUrl: form.get("baseUrl"),
      authType: form.get("authType"),
      apiKey: form.get("authType") === "api_key" ? form.get("apiKey") : "",
      clientId: form.get("authType") === "oauth2" ? form.get("clientId") : "",
      clientSecret: form.get("authType") === "oauth2" ? form.get("clientSecret") : "",
      tokenUrl: form.get("authType") === "oauth2" ? form.get("tokenUrl") : "",
      scopes: form.get("authType") === "oauth2" ? form.get("scopes") : "",
      username: form.get("username"),
      password: form.get("password"),
      accountId: form.get("accountId"),
      webhookUrl: form.get("webhookUrl"),
      webhookStatus: form.get("webhookStatus"),
      webhookEvents: form.get("webhookEvents"),
      webhookSecret: form.get("webhookSecret"),
      status: "active"
    };
    const saved = editingIntegration
      ? await updateIntegrationConfig(providerId, config)
      : await saveIntegrationConfig(config);
    await refreshAccessData();
    event.currentTarget.reset();
    setEditingIntegration(null);
    setIntegrationModalOpen(false);
    setIntegrationAuthType("api_key");
    setIntegrationWebhookStatus("inactive");
    setStatus(`${saved.displayName || saved.providerId} integration saved.`);
  }

  function editIntegration(config) {
    setEditingIntegration(config);
    setIntegrationAuthType(config.authType || "api_key");
    setIntegrationWebhookStatus(config.webhookStatus || "inactive");
    setIntegrationModalOpen(true);
    setStatus("");
  }

  function clearIntegrationEdit() {
    setEditingIntegration(null);
    setIntegrationAuthType("api_key");
    setIntegrationWebhookStatus("inactive");
    setStatus("");
  }

  function openCreateIntegration() {
    clearIntegrationEdit();
    setIntegrationModalOpen(true);
  }

  async function handleDeactivateIntegration(providerId) {
    const saved = await deactivateIntegrationConfig(providerId);
    await refreshAccessData();
    setStatus(`${saved?.displayName || providerId} integration deactivated.`);
  }

  async function confirmPendingAction() {
    if (!confirmation) return;
    try {
      await confirmation.onConfirm();
      setConfirmation(null);
    } catch (error) {
      setStatus(error.message);
      setConfirmation(null);
    }
  }

  return (
    <section className="view active" data-module="admin">
      <section className="table-panel admin-workspace">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Administration</p>
            <h2>Access and Tenant Setup</h2>
          </div>
          <span className="badge neutral">Access API</span>
        </div>
        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          {adminTabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={activeTab === id ? "active" : ""}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        {status && <p className="auth-status neutral">{status}</p>}
        {loading && <LoadingIndicator label="Loading admin data" />}

        {activeTab === "users" && renderUsersTab()}
        {activeTab === "roleMapping" && renderRoleMappingTab()}
        {activeTab === "roles" && renderRolesTab()}
        {activeTab === "integrations" && renderIntegrationsTab()}
      </section>

      {confirmation && (
        <div className="confirm-backdrop" role="presentation">
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Admin confirmation</p>
                <h2 id="confirm-title">{confirmation.title}</h2>
              </div>
            </div>
            <p className="route">{confirmation.message}</p>
            <div className="modal-actions">
              <button className="ghost-button" type="button" onClick={() => setConfirmation(null)}>Cancel</button>
              <button className="primary-button" type="button" onClick={confirmPendingAction}>{confirmation.confirmLabel}</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );

  function renderUsersTab() {
    return (
      <div className="admin-tab-panel">
        {!isSuperUser && <p className="route">Super User access is required to grant Admin or Super User roles.</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th>Role</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td><strong>{user.name}</strong><br /><span className="route">{user.email}</span></td>
                  <td><span className={`badge ${user.status === "active" ? "good" : user.status === "disabled" ? "bad" : "warn"}`}>{user.status || "active"}</span></td>
                  <td>
                    <select aria-label={`Role for ${user.name}`} value={user.role} onChange={(event) => handleAssignRole(user.id, event.target.value)}>
                      {roles.map((role) => {
                        const roleIsPrivileged = role.name === "Admin" || role.name === SUPER_USER_ROLE;
                        return <option key={role.id} value={role.name} disabled={roleIsPrivileged && !isSuperUser}>{role.name}</option>;
                      })}
                    </select>
                  </td>
                  <td>{user.user_type_name || user.user_type_id || "Employee"}</td>
                  <td>
                    <div className="row-actions">
                      {user.status === "pending" && <button className="primary-button" type="button" onClick={() => handleUserStatus(user, "approve")}>Approve</button>}
                      {user.status !== "disabled" && user.id !== authSession?.user?.id && <button className="ghost-button" type="button" onClick={() => handleUserStatus(user, "disable")}>Disable</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderRoleMappingTab() {
    return (
      <div className="admin-tab-panel">
        <div className="setup-actions">
          <button className="primary-button" type="button" onClick={() => setRoleModalOpen(true)}>Create Role</button>
        </div>
        {roleModalOpen && (
          <AdminModal title="Create Role" eyebrow="Access" onClose={() => setRoleModalOpen(false)}>
          <form className="admin-form" onSubmit={handleCreateRole}>
            <div className="panel-header"><h3>Create Role</h3></div>
            <label>
              Role name
              <input value={newRoleName} onChange={(event) => setNewRoleName(event.target.value)} placeholder="Safety Manager" required />
            </label>
            <div className="module-check-grid compact" aria-label="New role module access">
              {moduleOptions.map((module) => (
                <label className="check-card" key={module.id}>
                  <input type="checkbox" checked={newRoleModules.includes(module.id)} onChange={() => toggleNewRoleModule(module.id)} />
                  <span>{module.label}</span>
                </label>
              ))}
            </div>
            <button className="primary-button" type="submit">Create Role</button>
          </form>
          </AdminModal>
        )}

          <div className="admin-form">
            <div className="panel-header"><h3>Create Mapping</h3></div>
            <label>
              Role
              <select value={selectedRole?.id || ""} onChange={(event) => setSelectedRoleId(event.target.value)}>
                {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
              </select>
            </label>
            {selectedRole && (
              <div className="role-summary">
                <div><span className="summary-label">Mapped users</span><strong>{users.filter((user) => user.role === selectedRole.name).length}</strong></div>
                <div><span className="summary-label">Mapped modules</span><strong>{selectedRole.modules.length}</strong></div>
              </div>
            )}
          </div>

        {selectedRole && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Mapping Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {moduleOptions.map((module) => {
                  const mapped = selectedRole.modules.includes(module.id);
                  return (
                    <tr key={module.id}>
                      <td><strong>{module.label}</strong><br /><span className="route">{module.id}</span></td>
                      <td><span className={`badge ${mapped ? "good" : "neutral"}`}>{mapped ? "Mapped" : "Not mapped"}</span></td>
                      <td>
                        <button
                          className={mapped ? "ghost-button" : "primary-button"}
                          type="button"
                          disabled={selectedRole.name === SUPER_USER_ROLE}
                          onClick={() => handleRoleModuleChange(selectedRole, module.id)}
                        >
                          {mapped ? "Remove" : "Create Mapping"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderRolesTab() {
    return (
      <div className="admin-tab-panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Users</th>
              <th>Modules</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td><strong>{role.name}</strong></td>
                <td>{users.filter((user) => user.role === role.name).length}</td>
                <td>
                  <div className="mapping-mini-list">
                    {moduleOptions.map((module) => (
                      <span className={role.modules.includes(module.id) ? "mapping-chip active" : "mapping-chip"} key={module.id}>{module.label}</span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderIntegrationsTab() {
    const configuredProviderIds = new Set((integrationConfigs || []).map((config) => config.providerId));
    const providerRows = (integrationProviders || []).filter((provider) => provider.category === "tracking");
    const createProviderOptions = providerRows.filter((provider) => !configuredProviderIds.has(provider.id));
    const providerOptions = editingIntegration
      ? providerRows.filter((provider) => provider.id === editingIntegration.providerId)
      : createProviderOptions;
    return (
      <div className="admin-tab-panel">
        <div className="setup-actions">
          <button className="primary-button" type="button" onClick={openCreateIntegration} disabled={!createProviderOptions.length}>Create Integration</button>
        </div>
        {integrationModalOpen && (
          <AdminModal title={editingIntegration ? "Edit Provider" : "Provider Setup"} eyebrow="Integrations" onClose={() => setIntegrationModalOpen(false)}>
          <form className="admin-form" onSubmit={handleIntegrationSubmit} key={editingIntegration?.providerId || "new-integration"}>
            <div className="panel-header"><h3>{editingIntegration ? "Edit Provider" : "Provider Setup"}</h3>{editingIntegration && <button className="ghost-button" type="button" onClick={clearIntegrationEdit}>New</button>}</div>
            <label>Provider<select name="providerId" required disabled={Boolean(editingIntegration)} defaultValue={editingIntegration?.providerId || providerOptions[0]?.id || ""}>{providerOptions.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</select></label>
            {!providerOptions.length && !editingIntegration && <p className="route">All tracking providers already have a setup. Edit an existing provider instead.</p>}
            <label>Display Name<input name="displayName" maxLength="120" required defaultValue={editingIntegration?.displayName || ""} placeholder="Company tracking provider" /></label>
            <label>Base URL<input name="baseUrl" type="url" maxLength="500" required defaultValue={editingIntegration?.baseUrl || ""} placeholder="https://api.provider.com" /></label>
            <label>
              Authentication
              <select name="authType" value={integrationAuthType} required onChange={(event) => setIntegrationAuthType(event.target.value)}>
                <option value="api_key">API Key</option>
                <option value="oauth2">OAuth 2.0 Client Credentials</option>
              </select>
            </label>
            {integrationAuthType === "api_key" && (
              <label>API Key<input name="apiKey" type="password" required={!editingIntegration && integrationAuthType === "api_key"} placeholder={editingIntegration?.hasApiKey ? "Saved; leave blank to keep existing" : "Stored once for this tenant"} /></label>
            )}
            {integrationAuthType === "oauth2" && (
              <>
                <label>Client ID<input name="clientId" maxLength="255" required defaultValue={editingIntegration?.clientId || ""} /></label>
                <label>Client Secret<input name="clientSecret" type="password" required={!editingIntegration && integrationAuthType === "oauth2"} placeholder={editingIntegration?.hasClientSecret ? "Saved; leave blank to keep existing" : ""} /></label>
                <label>Token URL<input name="tokenUrl" type="url" maxLength="500" required defaultValue={editingIntegration?.tokenUrl || ""} placeholder="https://provider.com/oauth/token" /></label>
                <label>Scopes<input name="scopes" maxLength="500" defaultValue={editingIntegration?.scopes || ""} placeholder="vehicles.read drivers.read" /></label>
              </>
            )}
            <label>Username<input name="username" defaultValue={editingIntegration?.username || ""} /></label>
            <label>Password<input name="password" type="password" placeholder={editingIntegration?.hasPassword ? "Saved; leave blank to keep existing" : ""} /></label>
            <label>Account ID<input name="accountId" maxLength="255" defaultValue={editingIntegration?.accountId || ""} /></label>
            <div className="panel-header compact-header"><h3>Webhook Settings</h3></div>
            <label>
              Webhooks
              <select name="webhookStatus" value={integrationWebhookStatus} onChange={(event) => setIntegrationWebhookStatus(event.target.value)}>
                <option value="inactive">Inactive</option>
                <option value="active">Active</option>
              </select>
            </label>
            <label>Webhook URL<input name="webhookUrl" type="url" maxLength="500" required={integrationWebhookStatus === "active"} defaultValue={editingIntegration?.webhookUrl || ""} placeholder={`${API_BASE_URL}/api/webhooks/{provider}`} /></label>
            <label>Webhook Events<textarea name="webhookEvents" required={integrationWebhookStatus === "active"} defaultValue={editingIntegration?.webhookEvents || ""} placeholder="vehicle.location, driver.hos, dvir.updated" /></label>
            <label>Webhook Secret<input name="webhookSecret" type="password" placeholder={editingIntegration?.hasWebhookSecret ? "Saved; leave blank to keep existing secret" : "Leave blank to keep existing secret"} /></label>
            <button className="primary-button" type="submit" disabled={!editingIntegration && !providerOptions.length}>Save Integration</button>
          </form>
          </AdminModal>
        )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Status</th>
                  <th>Credentials</th>
                  <th>Webhooks</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {integrationConfigs.length ? integrationConfigs.map((config) => {
                  const provider = integrationProviders.find((item) => item.id === config.providerId);
                  return (
                    <tr key={config.providerId}>
                      <td><strong>{config.displayName || provider?.name || config.providerId}</strong><br /><span className="route">{config.baseUrl || "No base URL"}</span></td>
                      <td><span className={`badge ${config.status === "active" ? "good" : "bad"}`}>{config.status}</span></td>
                      <td>{config.authType === "oauth2" ? "OAuth2" : "API key"} {config.hasApiKey || config.hasClientSecret || config.hasPassword ? "saved" : "not saved"}</td>
                      <td><span className={`badge ${config.webhookStatus === "active" ? "good" : "neutral"}`}>{config.webhookStatus || "inactive"}</span><br /><span className="route">{config.webhookEvents || "No events"}</span></td>
                      <td><div className="row-actions"><button className="ghost-button" type="button" onClick={() => editIntegration(config)}>Edit</button>{config.status !== "inactive" && <button className="ghost-button" type="button" onClick={() => handleDeactivateIntegration(config.providerId)}>Deactivate</button>}</div></td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan="5">No integrations configured yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
      </div>
    );
  }
}

function AdminModal({ title, eyebrow, onClose, children }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card setup-modal-card admin-role-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title">
        <div className="modal-header">
          <div><p className="eyebrow">{eyebrow}</p><h2 id="admin-modal-title">{title}</h2></div>
          <button className="icon-button" type="button" title="Close" onClick={onClose}>X</button>
        </div>
        {children}
      </div>
    </div>
  );
}
