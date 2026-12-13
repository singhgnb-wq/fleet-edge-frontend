import React from "react";
import { LoadingIndicator } from "./LoadingIndicator.jsx";

export function PagedTableFooter({ count, pageInfo, onNext, onReset, loading }) {
  return (
    <div className="table-pager">
      {loading ? <LoadingIndicator label="Loading records" compact /> : <span>{count} records loaded</span>}
      <div className="row-actions">
        <button className="ghost-button" type="button" onClick={onReset} disabled={loading}>First Page</button>
        <button className="primary-button" type="button" onClick={onNext} disabled={loading || !pageInfo?.hasMore}>Next Page</button>
      </div>
    </div>
  );
}
